"""Trains the reader of pieces: train.py <folder of .npz> <out.json> [names left out, to measure with them].

A small network that sees one square in grey, 24 x 24, and says what is on it. Written as numbers of 8 bits.
"""
import base64
import glob
import json
import os
import sys

import numpy as np
import torch
import torch.nn.functional as F
from torch import nn

SEEDS = 7
STEPS = int(os.environ.get('STEPS', 2500))


class Reader(nn.Module):
    def __init__(self, a=16, b=32, c=48):
        super().__init__()
        self.layers = nn.ModuleList([nn.Conv2d(1, a, 3, padding=1), nn.Conv2d(a, b, 3, padding=1), nn.Conv2d(b, c, 3, padding=1)])
        self.last = nn.Linear(c * 9, 13)

    def forward(self, x):
        for layer in self.layers:
            x = F.max_pool2d(F.relu(layer(x)), 2)
        return self.last(F.dropout(x.flatten(1), 0.2, self.training))


def normal(x):
    """The square between its darkest and its lightest: 0 to 1."""
    lo, hi = x.amin((1, 2, 3), keepdim=True), x.amax((1, 2, 3), keepdim=True)
    return (x - lo) / (hi - lo).clamp(min=60)


def altered(x):
    """The same squares as other books could print them: moved, larger, softer, on another ground, with noise."""
    n = len(x)
    scale = 1 + (torch.rand(n, 2) - 0.5) * 0.3
    turn = (torch.rand(n) - 0.5) * 0.08
    move = (torch.rand(n, 2) - 0.5) * 0.28
    theta = torch.stack([torch.stack([scale[:, 0], turn, move[:, 0]], 1), torch.stack([-turn, scale[:, 1], move[:, 1]], 1)], 1)
    x = F.grid_sample(x, F.affine_grid(theta, x.shape, align_corners=False), padding_mode='border', align_corners=False)
    soft = F.avg_pool2d(F.pad(x, (1, 1, 1, 1), mode='replicate'), 3, 1)
    k = torch.rand(n, 1, 1, 1) * (torch.rand(n, 1, 1, 1) < 0.5)
    x = x * (1 - k) + soft * k
    # A plain ground of any grey under the ink, as on coloured squares.
    ground = 255 - torch.rand(n, 1, 1, 1) * 130 * (torch.rand(n, 1, 1, 1) < 0.4)
    x = x * ground / 255
    # Lines of a hatched square.
    yy, xx = torch.meshgrid(torch.arange(24.0), torch.arange(24.0), indexing='ij')
    step = 2 + torch.rand(n, 1, 1, 1) * 3
    lines = ((xx + yy * torch.where(torch.rand(n, 1, 1, 1) < 0.5, 1.0, -1.0)) % step < 1).float() * 70 * (torch.rand(n, 1, 1, 1) < 0.2)
    x = torch.where(x > 200, x - lines, x)
    ink = torch.rand(n, 1, 1, 1) * 60 * (torch.rand(n, 1, 1, 1) < 0.4)
    x = ink + x * (255 - ink) / 255
    return (x + torch.randn_like(x) * 10 * torch.rand(n, 1, 1, 1)).clamp(0, 255)


def main(folder, out, *left_out):
    torch.manual_seed(SEEDS)
    torch.set_num_threads(6)
    books = {os.path.basename(f)[:-4]: np.load(f) for f in sorted(glob.glob(folder + '/*.npz'))}
    data = {n: (torch.tensor(d['x'].reshape(-1, 1, 24, 24)).float(), torch.tensor(d['y'].reshape(-1)).long()) for n, d in books.items()}
    train = [n for n in data if n not in left_out]
    # Every book and every piece weigh the same.
    pools = [[torch.nonzero(data[n][1] == k).flatten() for k in range(13)] for n in train]
    net = Reader()
    best = torch.optim.AdamW(net.parameters(), 3e-3, weight_decay=1e-3)
    plan = torch.optim.lr_scheduler.OneCycleLR(best, 6e-3, STEPS)
    for step in range(STEPS):
        xs, ys = [], []
        for b, n in enumerate(train):
            for k in range(13):
                p = pools[b][k]
                if len(p):
                    i = p[torch.randint(len(p), (6 if k == 0 else 2,))]
                    xs.append(data[n][0][i]); ys.append(data[n][1][i])
        loss = F.cross_entropy(net(normal(altered(torch.cat(xs)))), torch.cat(ys), label_smoothing=0.02)
        best.zero_grad(); loss.backward(); best.step(); plan.step()
        if step % 500 == 499:
            print(step + 1, round(loss.item(), 3), flush=True)
    net.eval()
    # Numbers of 8 bits, checked as they will be used.
    weights = []
    with torch.no_grad():
        for p in net.parameters():
            top = p.abs().max().item() / 127
            q = (p / top).round().clamp(-127, 127)
            p.copy_(q * top)
            weights.append({'shape': list(p.shape), 'scale': top, 'data': base64.b64encode(q.to(torch.int8).numpy().tobytes()).decode()})
        for n, (x, y) in data.items():
            said = torch.cat([net(normal(part)).argmax(1) for part in x.split(8192)])
            wrong = (said != y).view(-1, 64).sum(1)
            print(('LEFT OUT ' if n in left_out else '') + n, 'squares %.3f%%' % (100 * (said == y).float().mean()), 'boards %.1f%%' % (100 * (wrong == 0).float().mean()), flush=True)
    json.dump({'letters': '.PNBRQKpnbrqk', 'weights': weights}, open(out, 'w'))
    print(os.path.getsize(out), 'bytes')


if __name__ == '__main__':
    main(*sys.argv[1:])
