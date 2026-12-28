# Chess dictionary

The words of chess, the openings, famous traps and games, the champions and how the title is won.

## Rules

<a id="board"></a>

### Board

*chessboard*

The playing field: 64 squares in eight ranks and eight files, light and dark in turn. Each player has a light square in the right-hand corner, h1 for White and a8 for Black.

![Board](boards/board.svg)

<a id="file"></a>

### File

A row of eight squares from one player to the other, named with a letter from a to h. An open file has no pawns; a half-open file has no pawns of one side. Rooks belong on them.

<a id="rank"></a>

### Rank

A row of eight squares from left to right, numbered from 1 to 8 counting from White's side.

<a id="diagonal"></a>

### Diagonal

A line of squares of one colour that touch at their corners. The longest, a1–h8 and h1–a8, have eight squares.

<a id="centre"></a>

### Centre

*center*

The squares e4, d4, e5 and d5. Pieces placed there reach both wings, so most openings are a fight for them, with pawns or with pieces that attack them from afar.

<a id="king"></a>

### King

It moves one square in any direction and may never step onto an attacked square. The game is about it: whoever checkmates the enemy king wins. In the endgame it becomes a fighting piece.

<a id="queen"></a>

### Queen

The strongest piece: it moves like a rook and like a bishop, any number of squares. It is worth about nine pawns.

<a id="rook"></a>

### Rook

It moves any number of squares along files and ranks, and is worth about five pawns. It also takes part in castling.

<a id="bishop"></a>

### Bishop

It moves any number of squares along diagonals, so it never leaves the colour it stands on. It is worth about three pawns.

<a id="knight"></a>

### Knight

It moves in an L: two squares in one direction and one to the side. It is the only piece that jumps over others, and every move changes the colour of its square. It is worth about three pawns.

<a id="pawn"></a>

### Pawn

It moves one square forward, or two from its first square, and captures one square diagonally forward. It never goes back, so its moves shape the whole game.

<a id="exchange-values"></a>

### Value of the pieces

*relative value*

A rough scale to judge exchanges: pawn 1, knight 3, bishop 3, rook 5, queen 9. The position decides in the end: an active knight can be better than a rook with no open file.

<a id="castling"></a>

### Castling

*castle*

The king moves two squares towards a rook and the rook jumps to its other side. Neither may have moved before, no piece may stand between them, and the king may not be in check, pass through an attacked square or land on one. Written O-O on the kingside and O-O-O on the queenside.

![Castling](boards/castling.svg)

It goes on: 8.O-O O-O-O

<a id="en-passant"></a>

### En passant

When a pawn advances two squares and lands beside an enemy pawn, that pawn may capture it as if it had advanced only one. The right lasts a single move.

![En passant](boards/en-passant.svg)

It goes on: 1.d4 exd3

<a id="promotion"></a>

### Promotion

*queening*

A pawn that reaches the last rank becomes a queen, rook, bishop or knight in the same move. It is nearly always a queen.

![Promotion](boards/promotion.svg)

It goes on: 1.e8=Q

<a id="underpromotion"></a>

### Underpromotion

Promotion to a piece other than a queen, because a knight gives check or a queen would leave the rival without moves. Here the new knight checks and wins the queen.

![Underpromotion](boards/underpromotion.svg)

It goes on: 1.e8=N+ Kd7 2.Nxf6+

<a id="check"></a>

### Check

An attack on the king. It must be answered at once: moving the king, capturing the attacker or placing a piece in between.

<a id="checkmate"></a>

### Checkmate

*mate*

Check that cannot be answered. It ends the game.

![Checkmate](boards/checkmate.svg)

It goes on: 1.Ra8#

<a id="stalemate"></a>

### Stalemate

The player to move is not in check and has no legal move. The game is a draw, which saves many lost endgames.

![Stalemate](boards/stalemate.svg)

<a id="draw"></a>

### Draw

*drawn game*

A game without a winner, half a point for each. It comes by agreement, stalemate, repetition, the fifty-move rule or lack of material to mate.

<a id="threefold"></a>

### Threefold repetition

If the same position appears three times with the same player to move and the same possible moves, that player may claim a draw. With five times the game ends by itself.

<a id="fifty"></a>

### Fifty-move rule

A player may claim a draw if in the last fifty moves of each side no pawn has moved and nothing has been captured. After seventy-five the arbiter ends the game.

<a id="perpetual"></a>

### Perpetual check

A series of checks that the king cannot escape. It saves games that were otherwise lost.

![Perpetual check](boards/perpetual.svg)

It goes on: 1.Qe8+ Kh7 2.Qh5+ Kg8 3.Qe8+

<a id="resign"></a>

### Resignation

*resign*

To give up a game that cannot be saved. The king is not taken in chess: the loser resigns or is mated.

<a id="touch-move"></a>

### Touch-move

*touched piece*

A player who deliberately touches a piece must move it, or capture it if it is the rival's. To put a piece right on its square one says "j'adoube" or "I adjust" first.

<a id="adoube"></a>

### J'adoube

*I adjust*

French for "I adjust". Said before touching a piece only to centre it on its square, so that the touch-move rule does not apply.

## Notation

<a id="algebraic"></a>

### Algebraic notation

The way of writing moves used today. Each square has a name, letter and number, and a move is the initial of the piece and the square it goes to: Nf3. Pawns have no initial: e4. A capture has an x, check a +, mate a #. When two equal pieces can go to the square, the file or the rank it came from is added: Nbd2, R1e2.

**1.e4 e5 2.Nf3 Nc6 3.Bb5**

![Algebraic notation](boards/algebraic.svg)

<a id="descriptive"></a>

### Descriptive notation

The way of writing of most English and Spanish books until about 1980. Files bear the name of the piece that begins on them and each player counts the ranks from their own side, so every square has two names: White's e4 is P-K4 in English and P4R in Spanish, and Black's e5 is written the same.

<a id="figurine"></a>

### Figurine notation

Algebraic notation with a small drawing of the piece in place of its initial, so it reads the same in every language.

<a id="long-algebraic"></a>

### Long algebraic notation

It writes both the square a piece leaves and the one it goes to: Ng1-f3. It is longer, and leaves no doubt.

<a id="icc"></a>

### Numeric notation

*ICCF notation*

The notation of correspondence chess between countries, only with figures: files are also numbered, and 5254 is e2–e4.

<a id="fen"></a>

### FEN

*Forsyth–Edwards notation*

A line of text that describes one position: the pieces rank by rank, who is to move, the castling rights, the en passant square and the move counters. Programs use it to exchange positions.

<a id="pgn"></a>

### PGN

*portable game notation*

The text format for whole games, with their players, event and date, moves, variations and comments. Any chess program reads it.

<a id="signs"></a>

### Annotation symbols

*move marks*

Marks after a move: ! good, !! brilliant, ? mistake, ?? blunder, !? interesting, ?! doubtful. For positions: = equal, += or ⩲ White is slightly better, ± White is better, +- White is winning, and the reverse for Black.

<a id="variation"></a>

### Variation

*line*

A series of moves that could have been played instead of those of the game, or a named branch of an opening. A subvariation is a branch of a variation.

## Tactics

<a id="fork"></a>

### Fork

*double attack*

One piece attacks two or more at the same time. Knights are the masters of it, and pawns do it too.

![Fork](boards/fork.svg)

It goes on: 1.Nxc7+ Kd7 2.Nxa8

<a id="pin"></a>

### Pin

A piece cannot move, or should not, because it would uncover a more valuable one behind it. If the king is behind, the pin is absolute and the piece cannot legally leave the line.

![Pin](boards/pin.svg)

<a id="skewer"></a>

### Skewer

*x-ray attack*

A pin turned round: the valuable piece stands in front, must move, and the one behind is lost.

![Skewer](boards/skewer.svg)

It goes on: 1...Kd5 2.Bxb8

<a id="discovered"></a>

### Discovered attack

*discovered check*

A piece moves away and opens the line of another behind it. If the opened line gives check, the piece that moves can do almost anything, since the check must be answered.

![Discovered attack](boards/discovered.svg)

It goes on: 1.Nc4+ Kd7 2.Nxa5

<a id="double-check"></a>

### Double check

A discovered check in which the piece that moves gives check too. Only a king move answers it.

![Double check](boards/double-check.svg)

It goes on: 1.Nd6+

<a id="windmill"></a>

### Windmill

*see-saw*

A rook and a bishop give direct and discovered checks in turn, and the rook takes something each time. Torre did it to Lasker in Moscow in 1925.

![Windmill](boards/windmill.svg)

It goes on: 1.Rxf7+ Kg8 2.Rg7+ Kh8 3.Rxb7+ Kg8 4.Rg7+ Kh8 5.Rxa7+ Kg8 6.Rxa8

<a id="deflection"></a>

### Deflection

A defender is forced to leave the square or the line it was guarding. Here the black queen guards e8, and if it takes, the rook mates.

![Deflection](boards/deflection.svg)

It goes on: 1.Qg4 Qxg4 2.Re8#

<a id="decoy"></a>

### Decoy

*attraction*

A sacrifice that draws a piece, often the king, to a square where it is worse. So Réti beat Tartakower in Vienna in 1910: the queen draws the king into a double check.

**1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4**

![Decoy](boards/decoy.svg)

It goes on: 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8#

<a id="overload"></a>

### Overloading

*overworked piece*

A piece has more than one task to defend. When it carries out one, it fails in the other.

<a id="interference"></a>

### Interference

A piece is placed between an enemy piece and what it was defending.

<a id="clearance"></a>

### Clearance

A piece leaves a square or a line, often with a sacrifice, so that another can use it.

<a id="removing"></a>

### Removing the defender

*undermining*

The piece that defends is captured or driven away, and what it defended falls. Here only the knight guards h7.

![Removing the defender](boards/removing.svg)

It goes on: 1.Bxf6 Qxf6 2.Qxh7#

<a id="zwischenzug"></a>

### Zwischenzug

*in-between move, intermediate move*

In place of the move everyone expects, usually a recapture, another is played first with a threat that must be answered. The word is German for "in-between move".

<a id="desperado"></a>

### Desperado

A piece that is lost anyway sells itself as dearly as it can.

<a id="sacrifice"></a>

### Sacrifice

*sac*

Material given up on purpose for something that is worth more: an attack, time, a mate. A real sacrifice cannot be calculated to the end; a sham one gets its price back at once.

<a id="combination"></a>

### Combination

A forced series of moves, usually with a sacrifice, that leads to a clear gain.

<a id="back-rank"></a>

### Back-rank mate

*corridor mate*

A rook or queen mates on the last rank, where the king is shut in by its own pawns. A pawn move that gives the king a square prevents it.

![Back-rank mate](boards/back-rank.svg)

It goes on: 1.Rxd8#

<a id="smothered"></a>

### Smothered mate

*Philidor's legacy*

A knight mates a king that its own pieces leave without air. The classic way gives up the queen first.

![Smothered mate](boards/smothered.svg)

It goes on: 1.Qc4+ Kh8 2.Nf7+ Kg8 3.Nh6+ Kh8 4.Qg8+ Rxg8 5.Nf7#

<a id="arabian"></a>

### Arabian mate

Rook and knight mate a king in the corner: the knight defends the rook and takes away the free square.

![Arabian mate](boards/arabian.svg)

It goes on: 1.Rh7#

<a id="anastasia"></a>

### Anastasia's mate

A knight on e7 and a rook or queen on the h-file mate a king at the edge. It takes its name from a novel by Wilhelm Heinse of 1803.

![Anastasia's mate](boards/anastasia.svg)

It goes on: 1.Rh4#

<a id="boden"></a>

### Boden's mate

Two bishops on crossed diagonals mate a king that has castled long. It is named after the Englishman Samuel Boden.

![Boden's mate](boards/boden.svg)

It goes on: 1.Ba6#

<a id="legal"></a>

### Legal's mate

White lets the queen be taken and mates with three minor pieces. Legal, Philidor's teacher, played it in Paris in the 18th century.

**1.e4 e5 2.Nf3 d6 3.Bc4 Bg4 4.Nc3 g6 5.Nxe5 Bxd1 6.Bxf7+ Ke7 7.Nd5#**

![Legal's mate](boards/legal.svg)

<a id="scholars"></a>

### Scholar's mate

Mate in four moves on f7. A careful answer to the first threat stops it, and then the early queen only loses time.

**1.e4 e5 2.Bc4 Nc6 3.Qh5 Nf6 4.Qxf7#**

![Scholar's mate](boards/scholars.svg)

<a id="fools"></a>

### Fool's mate

The shortest mate there is, in two moves, when White opens the king's own diagonal.

**1.f3 e5 2.g4 Qh4#**

![Fool's mate](boards/fools.svg)

<a id="greek-gift"></a>

### Greek gift

*bishop sacrifice on h7*

The bishop is given up on h7 to bring out the castled king, and knight and queen go after it. Greco already showed it in the 17th century.

![Greek gift](boards/greek-gift.svg)

It goes on: 1.Bxh7+ Kxh7 2.Ng5+ Kg8 3.Qh5

## Strategy

<a id="battery"></a>

### Battery

Two pieces that work on the same line, one behind the other: queen and bishop on a diagonal, or two rooks on a file.

<a id="initiative"></a>

### Initiative

The side that makes the threats has it, and the other must answer. It is worth material, but it fades if it is not used.

<a id="tempo"></a>

### Tempo

A move seen as a unit of time. One gains a tempo by developing with a threat and loses it by moving the same piece twice without need.

<a id="development"></a>

### Development

Bringing the pieces from their first squares to where they are of use. Falling behind is the usual cause of quick defeats.

<a id="gambit"></a>

### Gambit

An opening that gives up a pawn, or more, for quick development or for the centre. The word comes from the Italian for tripping someone up.

<a id="fianchetto"></a>

### Fianchetto

A bishop is developed on the long diagonal from b2, g2, b7 or g7, behind a pawn moved one square. Without that bishop the squares around it become weak.

**1.Nf3 Nf6 2.g3 g6 3.Bg2 Bg7**

![Fianchetto](boards/fianchetto.svg)

<a id="outpost"></a>

### Outpost

A square in enemy land that no enemy pawn can attack, defended by a pawn of one's own. A knight there is often worth a rook.

![Outpost](boards/outpost.svg)

<a id="weak-square"></a>

### Weak square

*hole*

A square that can no longer be defended with pawns. The enemy settles pieces there.

<a id="bad-bishop"></a>

### Bad bishop

A bishop shut in by its own pawns, fixed on squares of its colour. The good bishop has its pawns on the other colour.

![Bad bishop](boards/bad-bishop.svg)

<a id="bishop-pair"></a>

### Bishop pair

*two bishops*

Having both bishops against bishop and knight or two knights. It is an advantage in open positions, where they rule both colours.

<a id="opposite-bishops"></a>

### Opposite-coloured bishops

*bishops of opposite colours*

Each side has one bishop and they move on different colours. Endgames are often drawn even with two extra pawns; with more pieces they favour the attacker.

<a id="doubled"></a>

### Doubled pawns

Two pawns of one side on the same file. They are hard to defend and to move, but they open files for the rooks.

<a id="isolated"></a>

### Isolated pawn

*isolani*

A pawn with none of its own on the files beside it, so only pieces can defend it. The one on d4 gives space and attack in the middlegame and is a weakness in the endgame.

![Isolated pawn](boards/isolated.svg)

<a id="backward"></a>

### Backward pawn

A pawn whose neighbours have gone ahead and which cannot advance without being lost. The square in front of it is a target.

<a id="passed"></a>

### Passed pawn

A pawn that no enemy pawn can stop on its way to promotion. Nimzowitsch called it a criminal that should be kept under lock and key.

![Passed pawn](boards/passed.svg)

<a id="connected"></a>

### Connected passed pawns

Two passed pawns side by side that defend each other. On the sixth rank they usually beat a rook.

<a id="majority"></a>

### Pawn majority

More pawns than the rival on one wing. Advanced well, it makes a passed pawn.

<a id="minority"></a>

### Minority attack

Fewer pawns attack more, to leave a weak one among them. The model is b2–b4–b5 in the Exchange Variation of the Queen's Gambit.

![Minority attack](boards/minority.svg)

<a id="chain"></a>

### Pawn chain

Pawns that defend each other along a diagonal. It is attacked at its base, the only one without a pawn to defend it.

**1.e4 e6 2.d4 d5 3.e5 c5 4.c3**

![Pawn chain](boards/chain.svg)

<a id="hanging-pawns"></a>

### Hanging pawns

Two pawns side by side, usually on c and d, with no others on the neighbouring files. They command space, and need pieces to defend them.

<a id="blockade"></a>

### Blockade

A piece is placed right in front of a pawn to stop it. The knight does it best. The idea comes from Nimzowitsch.

<a id="prophylaxis"></a>

### Prophylaxis

Preventing what the rival wants before going on with one's own plan. Petrosian and Karpov were masters of it.

<a id="overprotection"></a>

### Overprotection

Defending an important point more times than needed. According to Nimzowitsch, the pieces that do it gain in strength.

<a id="space"></a>

### Space

*space advantage*

The squares behind one's own pawns. Whoever has more manoeuvres better; the other side is helped by exchanges.

<a id="exchange"></a>

### The exchange

*winning the exchange*

The difference between a rook and a minor piece. Giving a rook for a bishop or a knight on purpose is a positional exchange sacrifice, dear to Petrosian.

<a id="simplify"></a>

### Simplification

Exchanging pieces to go to an easier position, above all with extra material or under attack.

<a id="open-game"></a>

### Open position

*closed position*

Open positions have few pawns in the centre and favour bishops and speed. In closed ones the pawns are locked, and knights and slow plans do better.

<a id="counterplay"></a>

### Counterplay

The threats that the side under pressure makes for itself, instead of only defending.

<a id="luft"></a>

### Luft

*escape square*

German for "air": a pawn move in front of the castled king that gives it a square and prevents mate on the back rank.

<a id="en-prise"></a>

### En prise

*hanging piece*

French for "able to be taken": said of a piece that is attacked and not well defended.

<a id="kingside"></a>

### Kingside

*queenside*

The halves of the board: files e to h, and a to d.

## Endgames

<a id="opposition"></a>

### Opposition

The kings face each other with one square between them, and the one that does not have to move has the advantage: the other must give way. Here Black to move loses and White to move only draws.

![Opposition](boards/opposition.svg)

<a id="zugzwang"></a>

### Zugzwang

Any move makes the position worse, and yet one must move. It decides many pawn endgames. In the diagram whoever has to move loses the pawn, and the game with it. The word is German for "compulsion to move".

![Zugzwang](boards/zugzwang.svg)

<a id="square-rule"></a>

### Rule of the square

It tells whether a king catches a passed pawn. Draw a square from the pawn to the last rank: if the king gets into it, it arrives in time.

![Rule of the square](boards/square-rule.svg)

<a id="triangulation"></a>

### Triangulation

The king takes three moves to reach a square it could reach in two, so that the same position comes with the other side to move.

<a id="key-squares"></a>

### Key squares

*critical squares*

Squares that win if the king reaches them. For a pawn on e4 they are d6, e6 and f6.

![Key squares](boards/key-squares.svg)

<a id="lucena"></a>

### Lucena position

*building a bridge*

The basic win of rook and pawn against rook: the king is in front of the pawn on the seventh rank, and the rook on the fourth makes a bridge that shields it from checks.

![Lucena position](boards/lucena.svg)

It goes on: 1.Rd1+ Ke7 2.Rd4 Ra1 3.Kc7 Rc1+ 4.Kb6 Rb1+ 5.Kc6 Rc1+ 6.Kb5 Rb1+ 7.Rb4

<a id="philidor-position"></a>

### Philidor position

*third-rank defence*

The basic draw of rook against rook and pawn: the defender's rook holds the rank in front of the pawn until it advances, and then gives checks from behind.

![Philidor position](boards/philidor-position.svg)

<a id="reti"></a>

### Réti manoeuvre

*Réti study*

A king moves along a diagonal with two aims at once: to catch a pawn and to help its own. Richard Réti showed it in 1921 in a study that seems impossible.

![Réti manoeuvre](boards/reti.svg)

It goes on: 1.Kg7 h4 2.Kf6 Kb6 3.Ke5 h3 4.Kd6 h2 5.c7

<a id="rook-behind"></a>

### Rook behind the passed pawn

*Tarrasch rule*

Rooks belong behind passed pawns, one's own or the rival's: each step of the pawn gives them more room.

<a id="wrong-bishop"></a>

### Wrong bishop

*wrong rook pawn*

Bishop and rook's pawn do not win if the bishop does not control the promotion square and the enemy king reaches the corner.

![Wrong bishop](boards/wrong-bishop.svg)

<a id="fortress"></a>

### Fortress

A position that cannot be broken into, whatever extra material the rival has.

<a id="basic-mates"></a>

### Basic checkmates

*elementary mates*

Queen, rook, two bishops, or bishop and knight, always with the king, force mate against a bare king. Two knights cannot force it.

![Basic checkmates](boards/basic-mates.svg)

It goes on: 1.Qh8#

<a id="study"></a>

### Study

*endgame study*

A composed position with one way to win or draw, made for its beauty.

<a id="problem"></a>

### Chess problem

A composed position in which one must mate in a given number of moves. The first move, or key, should be only one and hard to see.

## Playing and tournaments

<a id="blunder"></a>

### Blunder

A move so bad that it changes the result.

<a id="fingerfehler"></a>

### Fingerfehler

*slip*

German for "finger slip": the hand plays something other than what was thought.

<a id="patzer"></a>

### Patzer

*woodpusher*

A weak player, said with affection or without it. From a German word for bungling.

<a id="kibitzer"></a>

### Kibitzer

Somebody who watches a game and comments on it, often unasked.

<a id="zeitnot"></a>

### Time trouble

*zeitnot*

Having too many moves to make and too little time on the clock.

<a id="clock"></a>

### Chess clock

*flag fall*

Two clocks joined, of which only that of the player to move runs. Whoever runs out of time loses, unless the rival has nothing to mate with.

<a id="increment"></a>

### Increment

*Fischer clock*

Seconds added to the clock with each move, so that nobody loses a won game for lack of time. Bobby Fischer patented a clock that did it.

<a id="time-controls"></a>

### Classical, rapid and blitz chess

*blitz, rapid*

The kinds of play by time. For FIDE, blitz is ten minutes or less for each player, rapid is more than ten and less than sixty, and classical is longer. Bullet, of two minutes or less, is played on the internet.

<a id="elo"></a>

### Elo rating

*rating*

A number for the strength of a player, worked out from results against others. Arpad Elo devised it and FIDE took it up in 1970. With 200 points more one expects about three points of every four.

<a id="titles"></a>

### Grandmaster

*international master, FIDE titles*

FIDE grants for life, from the highest: grandmaster (GM), international master (IM), FIDE master (FM) and candidate master (CM), and the women's titles WGM, WIM, WFM and WCM. A grandmaster needs three norms and a rating of 2500.

<a id="round-robin"></a>

### Round-robin

*all-play-all*

A tournament in which each player meets all the others, once or twice.

<a id="swiss"></a>

### Swiss system

For many players and few rounds: in each round those with the same score meet, and nobody plays the same rival twice.

<a id="tie-break"></a>

### Tie-break

*Sonneborn–Berger, Buchholz*

What decides between players with the same score: quick games, or a sum of the points of their rivals, as in the Buchholz and Sonneborn–Berger systems.

<a id="simul"></a>

### Simultaneous exhibition

*simul*

One strong player meets many at once, going from board to board.

<a id="blindfold"></a>

### Blindfold chess

Playing without seeing the board, only with the moves said aloud. Philidor, Morphy, Pillsbury, Alekhine and Najdorf gave famous displays.

<a id="correspondence"></a>

### Correspondence chess

Chess with days for each move, by post in the past and on servers today.

<a id="adjournment"></a>

### Adjournment

*sealed move*

Long games used to stop until another day. The player to move wrote the next move and sealed it in an envelope. It disappeared in the 1990s, because of computers.

<a id="theory"></a>

### Opening theory

*novelty*

What is known of the openings from games and analysis. A good move that had never been played is a novelty.

<a id="eco"></a>

### ECO code

*Encyclopaedia of Chess Openings*

A letter from A to E and two figures that name each opening: the Najdorf is B90 to B99. It comes from the Yugoslav encyclopaedia of the 1970s.

<a id="transposition"></a>

### Transposition

Reaching a known position with the moves in another order.

<a id="kriegspiel"></a>

### Kriegspiel

A kind of chess in which each player sees only their own pieces, and an arbiter tells which moves are possible.

<a id="chess960"></a>

### Chess960

*Fischer random, Freestyle*

Bobby Fischer's idea of 1996: the pieces of the first rank begin in one of 960 orders, the same for both, so openings learnt by heart are of no use.

<a id="engine"></a>

### Chess engine

*Stockfish, tablebase*

A program that calculates the best moves. Deep Blue beat Kasparov in 1997, and today no human matches Stockfish. Tablebases know the exact result of every position with seven pieces or fewer.

<a id="hypermodernism"></a>

### Hypermodernism

The school of Réti, Nimzowitsch and Breyer in the 1920s: the centre can also be ruled from afar, with pieces, and the rival's pawns there become targets.

<a id="sitzfleisch"></a>

### Sitzfleisch

German for the patience to stay seated for hours, waiting for the rival to tire.

## Openings

<a id="open-games"></a>

### Open Games

Those that begin 1.e4 e5. The oldest: they were nearly all that was played until the end of the 19th century, and they lead to quick development and open lines.

**1.e4 e5**

![Open Games](boards/open-games.svg)

<a id="semi-open"></a>

### Semi-Open Games

Those in which Black answers 1.e4 with something other than 1...e5: Sicilian, French, Caro-Kann, Pirc and others.

<a id="closed-games"></a>

### Closed Games

Those that begin 1.d4 d5, and in a wide sense all those of 1.d4. The centre opens later than after 1.e4 e5.

**1.d4 d5**

![Closed Games](boards/closed-games.svg)

<a id="flank"></a>

### Flank openings

White begins from the sides, with c4, Nf3, b3 or f4, and leaves the central pawns for later.

<a id="ruy-lopez"></a>

### Ruy Lopez

*Spanish Opening*

White puts pressure on the knight that defends e5. The priest Ruy López de Segura studied it in his book of 1561, and it is still the main test of 1...e5. Morphy's move 3...a6 is the usual answer.

**1.e4 e5 2.Nf3 Nc6 3.Bb5**

![Ruy Lopez](boards/ruy-lopez.svg)

<a id="marshall"></a>

### Marshall Attack

Black gives a pawn in the Ruy Lopez for a lasting attack on the king. Frank Marshall played it against Capablanca in New York in 1918, and lost to a famous defence.

**1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 Nf6 5.O-O Be7 6.Re1 b5 7.Bb3 O-O 8.c3 d5**

![Marshall Attack](boards/marshall.svg)

<a id="berlin"></a>

### Berlin Defence

A solid answer to the Ruy Lopez that often goes at once to an endgame without queens. Kramnik used it in 2000 to take the title from Kasparov, who did not win a single game.

**1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.O-O Nxe4 5.d4 Nd6 6.Bxc6 dxc6 7.dxe5 Nf5 8.Qxd8+ Kxd8**

![Berlin Defence](boards/berlin.svg)

<a id="italian"></a>

### Italian Game

*Giuoco Piano*

The bishop aims at f7, Black's weakest point. It is one of the oldest openings that are known, played already by Greco, and it is popular again among the best players in its slow form with d3.

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5**

![Italian Game](boards/italian.svg)

<a id="evans"></a>

### Evans Gambit

White gives the b-pawn to gain time and build a strong centre. The Welsh sea captain William Evans devised it in the 1820s. The Evergreen Game began this way.

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4**

![Evans Gambit](boards/evans.svg)

<a id="two-knights"></a>

### Two Knights Defence

Black attacks e4 instead of copying the bishop. White can go straight for f7 with 4.Ng5, and then Black gives a pawn for quick play.

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6**

![Two Knights Defence](boards/two-knights.svg)

<a id="fried-liver"></a>

### Fried Liver Attack

White gives a knight on f7 and draws the black king to the middle of the board. The name is Italian.

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Nf6 4.Ng5 d5 5.exd5 Nxd5 6.Nxf7**

![Fried Liver Attack](boards/fried-liver.svg)

<a id="scotch"></a>

### Scotch Game

White opens the centre at once. It is named after a match by letters between Edinburgh and London that began in 1824. Kasparov brought it back in 1990.

**1.e4 e5 2.Nf3 Nc6 3.d4 exd4 4.Nxd4**

![Scotch Game](boards/scotch.svg)

<a id="four-knights"></a>

### Four Knights Game

Both sides bring out both knights first. Solid and symmetrical.

**1.e4 e5 2.Nf3 Nc6 3.Nc3 Nf6**

![Four Knights Game](boards/four-knights.svg)

<a id="petrov"></a>

### Petrov Defence

*Russian Game*

Black does not defend e5 but attacks e4 in turn. It has a name for being safe. After 3.Nxe5 Black must play 3...d6 before taking on e4.

**1.e4 e5 2.Nf3 Nf6**

![Petrov Defence](boards/petrov.svg)

<a id="philidor-defence"></a>

### Philidor Defence

Solid, and a little cramped because it shuts in the king's bishop. Philidor recommended it in the 18th century.

**1.e4 e5 2.Nf3 d6**

![Philidor Defence](boards/philidor-defence.svg)

<a id="kings-gambit"></a>

### King's Gambit

White gives a pawn to open the f-file and take the centre. It ruled the romantic 19th century, and the Immortal Game began with it.

**1.e4 e5 2.f4**

![King's Gambit](boards/kings-gambit.svg)

<a id="vienna"></a>

### Vienna Game

White develops the queen's knight first and keeps f4 in reserve.

**1.e4 e5 2.Nc3**

![Vienna Game](boards/vienna.svg)

<a id="bishops-opening"></a>

### Bishop's Opening

The bishop comes out before the knight, often to reach the Italian Game while avoiding the Petrov.

**1.e4 e5 2.Bc4**

![Bishop's Opening](boards/bishops-opening.svg)

<a id="danish"></a>

### Danish Gambit

White gives two pawns for two bishops that aim at the black king.

**1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Bc4 cxb2 5.Bxb2**

![Danish Gambit](boards/danish.svg)

<a id="sicilian"></a>

### Sicilian Defence

The most played answer to 1.e4. Black fights for d4 with a side pawn, and the position stops being symmetrical from the first move, so both sides play to win.

**1.e4 c5**

![Sicilian Defence](boards/sicilian.svg)

<a id="najdorf"></a>

### Najdorf Variation

The most famous line of the Sicilian. The small move 5...a6 takes b5 from the white pieces and prepares ...e5 or ...b5. It bears the name of Miguel Najdorf, and it was the weapon of Fischer and Kasparov.

**1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 a6**

![Najdorf Variation](boards/najdorf.svg)

<a id="dragon"></a>

### Dragon Variation

The black bishop goes to g7 and looks along the whole diagonal. With castling on opposite sides both attack, and one tempo decides.

**1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 g6**

![Dragon Variation](boards/dragon.svg)

<a id="scheveningen"></a>

### Scheveningen Variation

Black keeps a small, flexible centre with pawns on d6 and e6. It is named after a Dutch seaside town where a tournament was played in 1923.

**1.e4 c5 2.Nf3 d6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e6**

![Scheveningen Variation](boards/scheveningen.svg)

<a id="sveshnikov"></a>

### Sveshnikov Variation

Black accepts a hole on d5 for active pieces. Yevgeny Sveshnikov showed in the 1970s that it was good, and Carlsen used it in his match of 2018.

**1.e4 c5 2.Nf3 Nc6 3.d4 cxd4 4.Nxd4 Nf6 5.Nc3 e5**

![Sveshnikov Variation](boards/sveshnikov.svg)

<a id="smith-morra"></a>

### Smith–Morra Gambit

White gives a pawn against the Sicilian for open files and quick development.

**1.e4 c5 2.d4 cxd4 3.c3**

![Smith–Morra Gambit](boards/smith-morra.svg)

<a id="french"></a>

### French Defence

Black builds a firm chain and attacks the white centre with ...c5. The price is the bishop on c8, shut in by its own pawn on e6. It owes its name to a match by letters between Paris and London, begun in 1834.

**1.e4 e6 2.d4 d5**

![French Defence](boards/french.svg)

<a id="winawer"></a>

### Winawer Variation

Black pins the knight on c3 and doubles White's pawns, in exchange for the dark-squared bishop. The sharpest line of the French.

**1.e4 e6 2.d4 d5 3.Nc3 Bb4**

![Winawer Variation](boards/winawer.svg)

<a id="caro-kann"></a>

### Caro-Kann Defence

As solid as the French, but the bishop on c8 is free to come out. It is named after Horatio Caro and Marcus Kann, who studied it in 1886. Capablanca, Petrosian and Karpov played it.

**1.e4 c6 2.d4 d5**

![Caro-Kann Defence](boards/caro-kann.svg)

<a id="pirc"></a>

### Pirc Defence

*Modern Defence*

Black lets White take the centre and attacks it afterwards from g7. The Modern Defence is the same idea with ...g6 on the first move.

**1.e4 d6 2.d4 Nf6 3.Nc3 g6**

![Pirc Defence](boards/pirc.svg)

<a id="scandinavian"></a>

### Scandinavian Defence

Black attacks e4 at once. The queen comes out early and loses a tempo, but the position is simple and healthy. It is already in a poem from Valencia of about 1475, the oldest game known with modern rules.

**1.e4 d5 2.exd5 Qxd5 3.Nc3 Qa5**

![Scandinavian Defence](boards/scandinavian.svg)

<a id="alekhine-defence"></a>

### Alekhine's Defence

Black invites the white pawns forward in order to attack them later. Alekhine played it in Budapest in 1921.

**1.e4 Nf6 2.e5 Nd5**

![Alekhine's Defence](boards/alekhine-defence.svg)

<a id="queens-gambit"></a>

### Queen's Gambit

White offers a pawn, which can be won back, to draw Black's pawn away from the centre. It is one of the oldest openings and still one of the soundest.

**1.d4 d5 2.c4**

![Queen's Gambit](boards/queens-gambit.svg)

<a id="qga"></a>

### Queen's Gambit Accepted

Black takes the pawn, gives up the centre and hits back with ...c5. Holding on to the pawn usually ends badly.

**1.d4 d5 2.c4 dxc4**

![Queen's Gambit Accepted](boards/qga.svg)

<a id="qgd"></a>

### Queen's Gambit Declined

*Orthodox Defence*

Black holds d5 with ...e6. Solid, with the bishop on c8 as its only problem. In the match between Capablanca and Alekhine of 1927 it was played in 32 of the 34 games.

**1.d4 d5 2.c4 e6**

![Queen's Gambit Declined](boards/qgd.svg)

<a id="slav"></a>

### Slav Defence

Black holds d5 with ...c6 and does not shut in the bishop on c8.

**1.d4 d5 2.c4 c6**

![Slav Defence](boards/slav.svg)

<a id="semi-slav"></a>

### Semi-Slav Defence

*Meran Variation*

Pawns on both c6 and e6. It leads to some of the sharpest positions of all, such as the Botvinnik and the Meran variations.

**1.d4 d5 2.c4 c6 3.Nf3 Nf6 4.Nc3 e6**

![Semi-Slav Defence](boards/semi-slav.svg)

<a id="tarrasch-defence"></a>

### Tarrasch Defence

Black accepts an isolated pawn on d5 in return for free pieces. Siegbert Tarrasch held that it was the only correct answer to the Queen's Gambit.

**1.d4 d5 2.c4 e6 3.Nc3 c5**

![Tarrasch Defence](boards/tarrasch-defence.svg)

<a id="albin"></a>

### Albin Countergambit

Black gives a pawn to plant another on d4. It hides one of the best known traps, that of Lasker.

**1.d4 d5 2.c4 e5 3.dxe5 d4**

![Albin Countergambit](boards/albin.svg)

<a id="catalan"></a>

### Catalan Opening

A Queen's Gambit with the bishop on g2, from where it presses on the queenside. Tartakower gave it its name at the Barcelona tournament of 1929.

**1.d4 Nf6 2.c4 e6 3.g3**

![Catalan Opening](boards/catalan.svg)

<a id="kings-indian"></a>

### King's Indian Defence

Black lets White build a big centre and then attacks it, often with a storm of pawns against the king. Bronstein, Fischer and Kasparov made it famous.

**1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6**

![King's Indian Defence](boards/kings-indian.svg)

<a id="nimzo-indian"></a>

### Nimzo-Indian Defence

Black pins the knight and so fights for e4 without moving a central pawn. It is one of the most respected answers to 1.d4.

**1.d4 Nf6 2.c4 e6 3.Nc3 Bb4**

![Nimzo-Indian Defence](boards/nimzo-indian.svg)

<a id="queens-indian"></a>

### Queen's Indian Defence

The bishop on b7 watches e4. It is the companion of the Nimzo-Indian when White avoids it with 3.Nf3.

**1.d4 Nf6 2.c4 e6 3.Nf3 b6**

![Queen's Indian Defence](boards/queens-indian.svg)

<a id="grunfeld"></a>

### Grünfeld Defence

Black gives White the whole centre in order to attack it with pieces and ...c5. Ernst Grünfeld brought it into play in 1922. In the Game of the Century, Fischer played it at thirteen.

**1.d4 Nf6 2.c4 g6 3.Nc3 d5**

![Grünfeld Defence](boards/grunfeld.svg)

<a id="benoni"></a>

### Modern Benoni

An unbalanced structure: Black has more pawns on the queenside and White in the centre. Tal was fond of it.

**1.d4 Nf6 2.c4 c5 3.d5 e6 4.Nc3 exd5 5.cxd5 d6**

![Modern Benoni](boards/benoni.svg)

<a id="benko"></a>

### Benko Gambit

*Volga Gambit*

Black gives a pawn for two open files on the queenside. The pressure lasts into the endgame.

**1.d4 Nf6 2.c4 c5 3.d5 b5**

![Benko Gambit](boards/benko.svg)

<a id="budapest"></a>

### Budapest Gambit

Black gives a pawn that is nearly always won back, with quick development.

**1.d4 Nf6 2.c4 e5**

![Budapest Gambit](boards/budapest.svg)

<a id="dutch"></a>

### Dutch Defence

Black takes e4 under control from the first move at the cost of weakening the king a little. Its best known set-ups are the Stonewall and the Leningrad.

**1.d4 f5**

![Dutch Defence](boards/dutch.svg)

<a id="london"></a>

### London System

White brings the bishop to f4 and builds the same position against almost anything. It is easy to learn and popular at every level.

**1.d4 d5 2.Bf4 Nf6 3.e3**

![London System](boards/london.svg)

<a id="trompowsky"></a>

### Trompowsky Attack

White goes at the knight on the second move and takes the game out of the books. It is named after the Brazilian Octávio Trompowsky.

**1.d4 Nf6 2.Bg5**

![Trompowsky Attack](boards/trompowsky.svg)

<a id="english"></a>

### English Opening

White fights for d5 from the side. Howard Staunton played it in 1843 against Saint-Amant, and from that comes its name.

**1.c4**

![English Opening](boards/english.svg)

<a id="reti-opening"></a>

### Réti Opening

White attacks the centre from afar, without taking it. With this opening Réti beat Capablanca in New York in 1924, his first defeat in eight years.

**1.Nf3 d5 2.c4**

![Réti Opening](boards/reti-opening.svg)

<a id="bird"></a>

### Bird's Opening

The Dutch Defence with a move more. Henry Bird played it for decades.

**1.f4**

![Bird's Opening](boards/bird.svg)

## Traps

<a id="elephant-trap"></a>

### Elephant Trap

In the Queen's Gambit Declined White believes that the pinned knight on f6 cannot move and wins a pawn. It can: the bishop on b4 gives check and Black ends up a piece ahead.

**1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Nbd7 5.cxd5 exd5 6.Nxd5**

![Elephant Trap](boards/elephant-trap.svg)

It goes on: 6...Nxd5 7.Bxd8 Bb4+ 8.Qd2 Bxd2+ 9.Kxd2 Kxd8

<a id="lasker-trap"></a>

### Lasker Trap

In the Albin Countergambit a natural capture by White allows a pawn to reach f2 and promote to a knight with check.

**1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3 Bb4+ 5.Bd2 dxe3 6.Bxb4**

![Lasker Trap](boards/lasker-trap.svg)

It goes on: 6...exf2+ 7.Ke2 fxg1=N+ 8.Ke1 Qh4+

<a id="noahs-ark"></a>

### Noah's Ark Trap

In the Ruy Lopez the black pawns shut in the white bishop on b3 and win it. As old as the Ark, they used to say.

**1.e4 e5 2.Nf3 Nc6 3.Bb5 a6 4.Ba4 d6 5.d4 b5 6.Bb3 Nxd4 7.Nxd4 exd4 8.Qxd4**

![Noah's Ark Trap](boards/noahs-ark.svg)

It goes on: 8...c5 9.Qd5 Be6 10.Qc6+ Bd7 11.Qd5 c4

<a id="blackburne-shilling"></a>

### Blackburne Shilling Gambit

White takes the pawn on e5 that Black leaves on purpose, and is mated in the middle of the board. They say that Blackburne won his shillings with it.

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Nd4 4.Nxe5**

![Blackburne Shilling Gambit](boards/blackburne-shilling.svg)

It goes on: 4...Qg5 5.Nxf7 Qxg2 6.Rf1 Qxe4+ 7.Be2 Nf3#

<a id="siberian"></a>

### Siberian Trap

In the Smith–Morra Gambit Black threatens mate on h2 and, if White does not see it, wins the queen.

**1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Nxc3 Nc6 5.Nf3 e6 6.Bc4 Qc7 7.Qe2 Nf6 8.O-O Ng4 9.h3**

![Siberian Trap](boards/siberian.svg)

It goes on: 9...Nd4

<a id="rubinstein-trap"></a>

### Rubinstein Trap

In the Orthodox Defence White wins a pawn with a small combination on d5, because the black queen has nowhere to go. Rubinstein fell into it twice, in 1928 and 1930.

**1.d4 d5 2.c4 e6 3.Nc3 Nf6 4.Bg5 Be7 5.e3 O-O 6.Nf3 Nbd7 7.Rc1 c6 8.Bd3 a6 9.cxd5 exd5 10.O-O Re8 11.Qb3 h6 12.Bf4 Nh5**

![Rubinstein Trap](boards/rubinstein-trap.svg)

It goes on: 13.Nxd5 Nxf4 14.Nxf4

<a id="mortimer"></a>

### Mortimer Trap

In the Berlin Defence White takes the pawn on e5 and loses a piece: Black attacks knight and bishop, and if the knight leaves, a check on a5 picks up the other.

**1.e4 e5 2.Nf3 Nc6 3.Bb5 Nf6 4.d3 Ne7 5.Nxe5**

![Mortimer Trap](boards/mortimer.svg)

It goes on: 5...c6 6.Bc4 Qa5+ 7.Nc3 Qxe5

## Famous games

<a id="immortal"></a>

### Immortal Game

*Adolf Anderssen – Lionel Kieseritzky, London 1851*

Anderssen gave both rooks, a bishop and the queen, and mated with three minor pieces. It was a friendly game, played in London in 1851 beside the first international tournament.

**1.e4 e5 2.f4 exf4 3.Bc4 Qh4+ 4.Kf1 b5 5.Bxb5 Nf6 6.Nf3 Qh6 7.d3 Nh5 8.Nh4 Qg5 9.Nf5 c6 10.g4 Nf6 11.Rg1 cxb5 12.h4 Qg6 13.h5 Qg5 14.Qf3 Ng8 15.Bxf4 Qf6 16.Nc3 Bc5 17.Nd5 Qxb2 18.Bd6 Bxg1 19.e5 Qxa1+ 20.Ke2 Na6 21.Nxg7+ Kd8 22.Qf6+ Nxf6 23.Be7# 1-0**

![Immortal Game](boards/immortal.svg)

<a id="evergreen"></a>

### Evergreen Game

*Adolf Anderssen – Jean Dufresne, Berlin 1852*

An Evans Gambit that ends with a queen sacrifice and a mate by two bishops. Steinitz called it "the evergreen in Anderssen's laurel crown".

**1.e4 e5 2.Nf3 Nc6 3.Bc4 Bc5 4.b4 Bxb4 5.c3 Ba5 6.d4 exd4 7.O-O d3 8.Qb3 Qf6 9.e5 Qg6 10.Re1 Nge7 11.Ba3 b5 12.Qxb5 Rb8 13.Qa4 Bb6 14.Nbd2 Bb7 15.Ne4 Qf5 16.Bxd3 Qh5 17.Nf6+ gxf6 18.exf6 Rg8 19.Rad1 Qxf3 20.Rxe7+ Nxe7 21.Qxd7+ Kxd7 22.Bf5+ Ke8 23.Bd7+ Kf8 24.Bxe7# 1-0**

![Evergreen Game](boards/evergreen.svg)

<a id="opera"></a>

### Opera Game

*Paul Morphy – Duke of Brunswick and Count Isouard, Paris 1858*

Morphy played it in a box of the Paris opera against two noblemen who consulted. It is the best lesson there is on development: every piece takes part.

**1.e4 e5 2.Nf3 d6 3.d4 Bg4 4.dxe5 Bxf3 5.Qxf3 dxe5 6.Bc4 Nf6 7.Qb3 Qe7 8.Nc3 c6 9.Bg5 b5 10.Nxb5 cxb5 11.Bxb5+ Nbd7 12.O-O-O Rd8 13.Rxd7 Rxd7 14.Rd1 Qe6 15.Bxd7+ Nxd7 16.Qb8+ Nxb8 17.Rd8# 1-0**

![Opera Game](boards/opera.svg)

<a id="reti-tartakower"></a>

### Réti–Tartakower

*Richard Réti – Savielly Tartakower, Vienna 1910*

Mate in eleven moves with a double check, the shortest of the famous games.

**1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Nf6 5.Qd3 e5 6.dxe5 Qa5+ 7.Bd2 Qxe5 8.O-O-O Nxe4 9.Qd8+ Kxd8 10.Bg5+ Kc7 11.Bd8# 1-0**

![Réti–Tartakower](boards/reti-tartakower.svg)

<a id="lasker-bauer"></a>

### Lasker's double bishop sacrifice

*Emanuel Lasker – Johann Bauer, Amsterdam 1889*

The first famous game in which both bishops are given up on h7 and g7 to undress the castled king.

**1.f4 d5 2.e3 Nf6 3.b3 e6 4.Bb2 Be7 5.Bd3 b6 6.Nf3 Bb7 7.Nc3 Nbd7 8.O-O O-O 9.Ne2 c5 10.Ng3 Qc7 11.Ne5 Nxe5 12.Bxe5 Qc6 13.Qe2 a6 14.Nh5 Nxh5 15.Bxh7+ Kxh7 16.Qxh5+ Kg8 17.Bxg7 Kxg7 18.Qg4+ Kh7 19.Rf3 e5 20.Rh3+ Qh6 21.Rxh6+ Kxh6 22.Qd7 Bf6 23.Qxb7 Kg7 24.Rf1 Rab8 25.Qd7 Rfd8 26.Qg4+ Kf8 27.fxe5 Bg7 28.e6 Rb7 29.Qg6 f6 30.Rxf6+ Bxf6 31.Qxf6+ Ke8 32.Qh8+ Ke7 33.Qg7+ 1-0**

![Lasker's double bishop sacrifice](boards/lasker-bauer.svg)

<a id="century"></a>

### Game of the Century

*Donald Byrne – Robert James Fischer, New York 1956*

Bobby Fischer, thirteen years old, gave up his queen and a windmill took everything else. The name comes from Hans Kmoch.

**1.Nf3 Nf6 2.c4 g6 3.Nc3 Bg7 4.d4 O-O 5.Bf4 d5 6.Qb3 dxc4 7.Qxc4 c6 8.e4 Nbd7 9.Rd1 Nb6 10.Qc5 Bg4 11.Bg5 Na4 12.Qa3 Nxc3 13.bxc3 Nxe4 14.Bxe7 Qb6 15.Bc4 Nxc3 16.Bc5 Rfe8+ 17.Kf1 Be6 18.Bxb6 Bxc4+ 19.Kg1 Ne2+ 20.Kf1 Nxd4+ 21.Kg1 Ne2+ 22.Kf1 Nc3+ 23.Kg1 axb6 24.Qb4 Ra4 25.Qxb6 Nxd1 26.h3 Rxa2 27.Kh2 Nxf2 28.Re1 Rxe1 29.Qd8+ Bf8 30.Nxe1 Bd5 31.Nf3 Ne4 32.Qb8 b5 33.h4 h5 34.Ne5 Kg7 35.Kg1 Bc5+ 36.Kf1 Ng3+ 37.Ke1 Bb4+ 38.Kd1 Bb3+ 39.Kc1 Ne2+ 40.Kb1 Nc3+ 41.Kc1 Rc2# 0-1**

![Game of the Century](boards/century.svg)

<a id="kasparov-topalov"></a>

### Kasparov's Immortal

*Garry Kasparov – Veselin Topalov, Wijk aan Zee 1999*

A rook given on d4 drags the black king across the whole board to the first rank.

**1.e4 d6 2.d4 Nf6 3.Nc3 g6 4.Be3 Bg7 5.Qd2 c6 6.f3 b5 7.Nge2 Nbd7 8.Bh6 Bxh6 9.Qxh6 Bb7 10.a3 e5 11.O-O-O Qe7 12.Kb1 a6 13.Nc1 O-O-O 14.Nb3 exd4 15.Rxd4 c5 16.Rd1 Nb6 17.g3 Kb8 18.Na5 Ba8 19.Bh3 d5 20.Qf4+ Ka7 21.Rhe1 d4 22.Nd5 Nbxd5 23.exd5 Qd6 24.Rxd4 cxd4 25.Re7+ Kb6 26.Qxd4+ Kxa5 27.b4+ Ka4 28.Qc3 Qxd5 29.Ra7 Bb7 30.Rxb7 Qc4 31.Qxf6 Kxa3 32.Qxa6+ Kxb4 33.c3+ Kxc3 34.Qa1+ Kd2 35.Qb2+ Kd1 36.Bf1 Rd2 37.Rd7 Rxd7 38.Bxc4 bxc4 39.Qxh8 Rd3 40.Qa8 c3 41.Qa4+ Ke1 42.f4 f5 43.Kc1 Rd2 44.Qa7 1-0**

![Kasparov's Immortal](boards/kasparov-topalov.svg)

## The championship

<a id="world-championship"></a>

### World Chess Championship

The match for the title of best player in the world. The first that both players agreed to call so was that of Steinitz and Zukertort in 1886. Until 1946 the champion chose the rival and the terms. When Alekhine died as champion, FIDE took charge: in 1948 it held a tournament of five players, and from then on a cycle of qualifying events decides who may challenge. Between 1993 and 2006 there were two champions at once, because Kasparov and Short left FIDE to play on their own; the match between Kramnik and Topalov in Elista joined the titles again.

<a id="candidates"></a>

### Candidates Tournament

The last step before the title match: whoever wins it challenges the champion. The first was played in Budapest in 1950. From 1965 to the 1990s it was a series of knockout matches, and since 2013 it has been a tournament of eight players who meet each other twice, fourteen rounds in all. The places are won in the World Cup, in other tournaments of the cycle and by rating. After the tournament of Curaçao in 1962 Fischer accused the Soviet players of agreeing draws among themselves, and FIDE changed over to matches.

<a id="interzonal"></a>

### Interzonal Tournament

From 1948 to 1993, the event that qualified players for the Candidates. Those who did best in the zones into which FIDE divides the world met there.

<a id="fide"></a>

### FIDE

*International Chess Federation*

The world federation, founded in Paris on 20 July 1924. It sets the laws of the game, gives the titles, keeps the ratings and organises the world championship. Its motto is "Gens una sumus", we are one people.

<a id="olympiad"></a>

### Chess Olympiad

The world championship for national teams, every two years. The first official one was played in London in 1927.

<a id="womens-championship"></a>

### Women's World Championship

It has been played since 1927, when Vera Menchik won it in London. Menchik kept the title until her death in an air raid in 1944.

## Champions

<a id="philidor"></a>

### François-André Danican Philidor

*Philidor*

*1726–1795 · before the official title*

French composer and the best player of the 18th century. "The pawns are the soul of chess", he wrote in his book of 1749, the first to explain how to handle them.

<a id="anderssen"></a>

### Adolf Anderssen

*Anderssen*

*1818–1879 · before the official title*

A teacher of mathematics from Breslau who won the first international tournament, London 1851. The Immortal and the Evergreen are Anderssen's.

<a id="morphy"></a>

### Paul Morphy

*Morphy*

*1837–1884 · before the official title*

From New Orleans. In 1858 Morphy crossed the ocean, beat the best of Europe, Anderssen among them, and left serious chess at about 22. Nobody before had understood development and open lines so well.

<a id="steinitz"></a>

### Wilhelm Steinitz

*Steinitz*

*1836–1900 · champion 1886–1894*

The first official champion and the founder of positional play: an attack is right only when the position justifies it, and small advantages are gathered one by one. Born in Prague, Steinitz played for Austria and later for the United States.

<a id="lasker"></a>

### Emanuel Lasker

*Lasker*

*1868–1941 · champion 1894–1921*

Champion for 27 years, longer than anyone. A mathematician and philosopher, Lasker saw chess as a struggle between two people and was a master of difficult defence. Among his books are Common Sense in Chess and Lasker's Manual of Chess.

<a id="capablanca"></a>

### José Raúl Capablanca

*Capablanca*

*1888–1942 · champion 1921–1927*

The great Cuban player learned the moves at four. Simple, clear play and a perfect endgame. Capablanca went eight years, from 1916 to 1924, without losing a game, and took the title from Lasker without a defeat.

<a id="alekhine"></a>

### Alexander Alekhine

*Alekhine*

*1892–1946 · champion 1927–1935 and 1937–1946*

Deep combinations and an immense capacity for work. Alekhine beat Capablanca in 1927 in a match of 34 games, lost the title to Euwe, won it back, and is the only champion to have died holding it.

<a id="euwe"></a>

### Max Euwe

*Euwe*

*1901–1981 · champion 1935–1937*

A Dutch teacher of mathematics who surprised the world by beating Alekhine in 1935. Euwe was a great writer on chess and the president of FIDE from 1970 to 1978.

<a id="botvinnik"></a>

### Mikhail Botvinnik

*Botvinnik*

*1911–1995 · champion 1948–1957, 1958–1960 and 1961–1963*

An electrical engineer who made preparation a science and founded the Soviet school. Botvinnik lost the title twice and won it back twice in the return match. Karpov, Kasparov and Kramnik studied in his school.

<a id="smyslov"></a>

### Vasily Smyslov

*Smyslov*

*1921–2010 · champion 1957–1958*

Harmony above all, and wonderful endgames. Smyslov, who also sang opera, played three matches for the title with Botvinnik, and reached the final of the Candidates again at the age of 62.

<a id="tal"></a>

### Mikhail Tal

*Tal*

*1936–1992 · champion 1960–1961*

"The Magician of Riga". Tal's sacrifices could not always be proved right, but nobody could refute them at the board. Champion at 23, the youngest until then.

<a id="petrosian"></a>

### Tigran Petrosian

*Petrosian*

*1929–1984 · champion 1963–1969*

Nobody was harder to beat. Petrosian saw the rival's ideas before the rival did, and made the exchange sacrifice an ordinary weapon.

<a id="spassky"></a>

### Boris Spassky

*Spassky*

*1937–2025 · champion 1969–1972*

A complete player, equally good in every kind of position. Spassky lost the title to Fischer in Reykjavík in 1972, in the most famous match in history, and applauded one of the winner's games.

<a id="fischer"></a>

### Bobby Fischer

*Fischer*

*1943–2008 · champion 1972–1975*

Champion of the United States at fourteen. On the way to the title Fischer beat Taimanov 6–0 and Larsen 6–0, and then Spassky. In 1975 Fischer did not defend the title because FIDE did not accept every condition.

<a id="karpov"></a>

### Anatoly Karpov

*Karpov*

*1951 · champion 1975–1985; FIDE champion 1993–1999*

Took the title when Fischer did not play, and then proved it was deserved by winning more tournaments than anyone. A quiet style that leaves the rival without moves. Karpov's five matches with Kasparov are the longest duel in the history of the title.

<a id="kasparov"></a>

### Garry Kasparov

*Kasparov*

*1963 · champion 1985–2000*

Champion at 22 and number one in the world for almost twenty years. Attack, energy and very deep opening preparation. In 1997 Kasparov lost a match to the computer Deep Blue.

<a id="kramnik"></a>

### Vladimir Kramnik

*Kramnik*

*1975 · champion 2000–2007*

Beat Kasparov in 2000 with the wall of the Berlin Defence, and in 2006 joined the two titles again by beating Topalov.

<a id="khalifman"></a>

### Alexander Khalifman

*Khalifman*

*1966 · FIDE champion 1999–2000*

Won the FIDE knockout championship of Las Vegas.

<a id="ponomariov"></a>

### Ruslan Ponomariov

*Ponomariov*

*1983 · FIDE champion 2002–2004*

Won the FIDE knockout championship at eighteen, beating Ivanchuk in the final.

<a id="kasimdzhanov"></a>

### Rustam Kasimdzhanov

*Kasimdzhanov*

*1979 · FIDE champion 2004–2005*

Won the FIDE knockout championship of Tripoli, and later helped Anand to prepare the matches for the title.

<a id="topalov"></a>

### Veselin Topalov

*Topalov*

*1975 · FIDE champion 2005–2006*

Won the FIDE championship of San Luis without losing a game. Topalov lost the match of 2006 to Kramnik and that of 2010 to Anand.

<a id="anand"></a>

### Viswanathan Anand

*Anand*

*1969 · FIDE champion 2000–2002; champion 2007–2013*

The first champion from Asia, and the origin of the great boom of chess in India. Very fast, and the only one to win the title in a knockout, in a tournament and in matches.

<a id="carlsen"></a>

### Magnus Carlsen

*Carlsen*

*1990 · champion 2013–2023*

The Norwegian player with the highest rating ever reached, 2882. Carlsen squeezes positions that others would call drawn. After five matches for the title, chose not to defend it in 2023.

<a id="ding"></a>

### Ding Liren

*1992 · champion 2023–2024*

The first Chinese player to win the title, on tie-breaks against Nepomniachtchi in Astana.

<a id="gukesh"></a>

### Gukesh Dommaraju

*Gukesh*

*2006 · champion 2024–2026*

The youngest champion of all: Gukesh won the title at eighteen, in the last game of the match against Ding in Singapore.

<a id="sindarov"></a>

### Javokhir Sindarov

*Sindarov*

*2005 · champion since 2026*

From Uzbekistan. Won the World Cup of 2025, then the Candidates of 2026 with ten points out of fourteen, and at the end of that year took the title from Gukesh in Geneva.

## Titles and tournaments

### World championships

| Year | Place | Champion | Score | Rival |   |
|---|---|---|---|---|---|
| 1886 | New York, St. Louis, New Orleans | Wilhelm Steinitz | 12½–7½ | Johannes Zukertort |   |
| 1889 | Havana | Wilhelm Steinitz | 10½–6½ | Mikhail Chigorin |   |
| 1890–1891 | New York | Wilhelm Steinitz | 10½–8½ | Isidor Gunsberg |   |
| 1892 | Havana | Wilhelm Steinitz | 10–10 (2½–½) | Mikhail Chigorin |   |
| 1894 | New York, Philadelphia, Montreal | Emanuel Lasker | 12–7 | Wilhelm Steinitz |   |
| 1896–1897 | Moscow | Emanuel Lasker | 12½–4½ | Wilhelm Steinitz |   |
| 1907 | 8 cities of the United States | Emanuel Lasker | 11½–3½ | Frank Marshall |   |
| 1908 | Düsseldorf, Munich | Emanuel Lasker | 10½–5½ | Siegbert Tarrasch |   |
| 1910 | Vienna, Berlin | Emanuel Lasker | 5–5 | Carl Schlechter |   |
| 1910 (2) | Berlin | Emanuel Lasker | 9½–1½ | Dawid Janowski |   |
| 1921 | Havana | José Raúl Capablanca | 9–5 | Emanuel Lasker |   |
| 1927 | Buenos Aires | Alexander Alekhine | 18½–15½ | José Raúl Capablanca |   |
| 1929 | Germany and the Netherlands | Alexander Alekhine | 15½–9½ | Efim Bogoljubow |   |
| 1934 | 12 cities of Germany | Alexander Alekhine | 15½–10½ | Efim Bogoljubow |   |
| 1935 | 12 cities of the Netherlands | Max Euwe | 15½–14½ | Alexander Alekhine |   |
| 1937 | 9 cities of the Netherlands | Alexander Alekhine | 15½–9½ | Max Euwe |   |
| 1948 | The Hague, Moscow | Mikhail Botvinnik | 14–6 | Vasily Smyslov | tournament |
| 1951 | Moscow | Mikhail Botvinnik | 12–12 | David Bronstein |   |
| 1954 | Moscow | Mikhail Botvinnik | 12–12 | Vasily Smyslov |   |
| 1957 | Moscow | Vasily Smyslov | 12½–9½ | Mikhail Botvinnik |   |
| 1958 | Moscow | Mikhail Botvinnik | 12½–10½ | Vasily Smyslov |   |
| 1960 | Moscow | Mikhail Tal | 12½–8½ | Mikhail Botvinnik |   |
| 1961 | Moscow | Mikhail Botvinnik | 13–8 | Mikhail Tal |   |
| 1963 | Moscow | Tigran Petrosian | 12½–9½ | Mikhail Botvinnik |   |
| 1966 | Moscow | Tigran Petrosian | 12½–11½ | Boris Spassky |   |
| 1969 | Moscow | Boris Spassky | 12½–10½ | Tigran Petrosian |   |
| 1972 | Reykjavík | Bobby Fischer | 12½–8½ | Boris Spassky |   |
| 1975 |   | Anatoly Karpov | — | Bobby Fischer | Fischer did not play |
| 1978 | Baguio | Anatoly Karpov | 16½–15½ | Viktor Korchnoi |   |
| 1981 | Merano | Anatoly Karpov | 11–7 | Viktor Korchnoi |   |
| 1985 | Moscow | Garry Kasparov | 13–11 | Anatoly Karpov |   |
| 1986 | London, Leningrad | Garry Kasparov | 12½–11½ | Anatoly Karpov |   |
| 1987 | Seville | Garry Kasparov | 12–12 | Anatoly Karpov |   |
| 1990 | New York, Lyon | Garry Kasparov | 12½–11½ | Anatoly Karpov |   |
| 1993 | London | Garry Kasparov | 12½–7½ | Nigel Short | outside FIDE |
| 1995 | New York | Garry Kasparov | 10½–7½ | Viswanathan Anand | outside FIDE |
| 2000 | London | Vladimir Kramnik | 8½–6½ | Garry Kasparov | outside FIDE |
| 2004 | Brissago | Vladimir Kramnik | 7–7 | Peter Leko | outside FIDE |
| 1993 | Zwolle, Arnhem, Amsterdam, Jakarta | Anatoly Karpov | 12½–8½ | Jan Timman | FIDE title |
| 1996 | Elista | Anatoly Karpov | 10½–7½ | Gata Kamsky | FIDE title |
| 1998 | Lausanne | Anatoly Karpov | 3–3 (2–0) | Viswanathan Anand | knockout, FIDE title |
| 1999 | Las Vegas | Alexander Khalifman | 18½–11½ | Vladimir Akopian | knockout, FIDE title |
| 2000 | New Delhi, Tehran | Viswanathan Anand | 14–6 | Alexei Shirov | knockout, FIDE title |
| 2002 | Moscow | Ruslan Ponomariov | 19–9 | Vasyl Ivanchuk | knockout, FIDE title |
| 2004 | Tripoli | Rustam Kasimdzhanov | 20–10 | Michael Adams | knockout, FIDE title |
| 2005 | Potrero de los Funes | Veselin Topalov | 10–4 | Viswanathan Anand | tournament, FIDE title |
| 2006 | Elista | Vladimir Kramnik | 6–6 (2½–1½) | Veselin Topalov |   |
| 2007 | Mexico City | Viswanathan Anand | 9–5 | Vladimir Kramnik | tournament |
| 2008 | Bonn | Viswanathan Anand | 6½–4½ | Vladimir Kramnik |   |
| 2010 | Sofia | Viswanathan Anand | 6½–5½ | Veselin Topalov |   |
| 2012 | Moscow | Viswanathan Anand | 6–6 (2½–1½) | Boris Gelfand |   |
| 2013 | Chennai | Magnus Carlsen | 6½–3½ | Viswanathan Anand |   |
| 2014 | Sochi | Magnus Carlsen | 6½–4½ | Viswanathan Anand |   |
| 2016 | New York | Magnus Carlsen | 6–6 (3–1) | Sergey Karjakin |   |
| 2018 | London | Magnus Carlsen | 6–6 (3–0) | Fabiano Caruana |   |
| 2021 | Dubai | Magnus Carlsen | 7½–3½ | Ian Nepomniachtchi |   |
| 2023 | Astana | Ding Liren | 7–7 (2½–1½) | Ian Nepomniachtchi |   |
| 2024 | Singapore | Gukesh Dommaraju | 7½–6½ | Ding Liren |   |
| 2026 | Geneva | Javokhir Sindarov | 7½–5½ | Gukesh Dommaraju |   |

With 5–5, 12–12 or 7–7 the champion kept the title. In brackets, the tie-break. In tournaments the rival is the runner-up, and the score is that of the two of them.

### Candidates Tournament, Budapest 1950

|   | Player | Points |
|---|---|---|
| 1 | Bronstein | 12 |
| 2 | Boleslavsky | 12 |
| 3 | Smyslov | 10 |
| 4 | Keres | 9½ |
| 5 | Najdorf | 9 |
| 6 | Kotov | 8½ |
| 7 | Ståhlberg | 8 |
| 8 | Lilienthal | 7 |
| 9 | Szabó | 7 |
| 10 | Flohr | 7 |

The winner, first, went on to play for the title. Bronstein won the play-off against Boleslavsky 7½–6½.

### Candidates Tournament, Zurich 1953

|   | Player | Points |
|---|---|---|
| 1 | Smyslov | 18 |
| 2 | Bronstein | 16 |
| 3 | Keres | 16 |
| 4 | Reshevsky | 16 |
| 5 | Petrosian | 15 |
| 6 | Geller | 14½ |
| 7 | Najdorf | 14½ |
| 8 | Kotov | 14 |
| 9 | Taimanov | 14 |
| 10 | Averbakh | 13½ |
| 11 | Boleslavsky | 13½ |
| 12 | Szabó | 13 |
| 13 | Gligorić | 12½ |
| 14 | Euwe | 11½ |
| 15 | Ståhlberg | 8 |

### Candidates Tournament, Amsterdam 1956

|   | Player | Points |
|---|---|---|
| 1 | Smyslov | 11½ |
| 2 | Keres | 10 |
| 3 | Szabó | 9½ |
| 4 | Spassky | 9½ |
| 5 | Petrosian | 9½ |
| 6 | Bronstein | 9½ |
| 7 | Geller | 9½ |
| 8 | Filip | 8 |
| 9 | Panno | 8 |
| 10 | Pilnik | 5 |

### Candidates Tournament, Bled, Zagreb, Belgrade 1959

|   | Player | Points |
|---|---|---|
| 1 | Tal | 20 |
| 2 | Keres | 18½ |
| 3 | Petrosian | 15½ |
| 4 | Smyslov | 15 |
| 5 | Gligorić | 12½ |
| 6 | Fischer | 12½ |
| 7 | Ólafsson | 10 |
| 8 | Benko | 8 |

### Candidates Tournament, Curaçao 1962

|   | Player | Points |
|---|---|---|
| 1 | Petrosian | 17½ |
| 2 | Keres | 17 |
| 3 | Geller | 17 |
| 4 | Fischer | 14 |
| 5 | Korchnoi | 13½ |
| 6 | Benko | 12 |
| 7 | Tal | 7 |
| 8 | Filip | 7 |

Tal left the tournament ill before the last quarter.

### Candidates Tournament, London 2013

|   | Player | Points |
|---|---|---|
| 1 | Carlsen | 8½ |
| 2 | Kramnik | 8½ |
| 3 | Svidler | 8 |
| 4 | Aronian | 8 |
| 5 | Gelfand | 6½ |
| 6 | Grischuk | 6½ |
| 7 | Ivanchuk | 6 |
| 8 | Radjabov | 4 |

Carlsen came first by the number of wins.

### Candidates Tournament, Khanty-Mansiysk 2014

|   | Player | Points |
|---|---|---|
| 1 | Anand | 8½ |
| 2 | Karjakin | 7½ |
| 3 | Kramnik | 7 |
| 4 | Mamedyarov | 7 |
| 5 | Andreikin | 7 |
| 6 | Aronian | 6½ |
| 7 | Svidler | 6½ |
| 8 | Topalov | 6 |

### Candidates Tournament, Moscow 2016

|   | Player | Points |
|---|---|---|
| 1 | Karjakin | 8½ |
| 2 | Caruana | 7½ |
| 3 | Anand | 7½ |
| 4 | Svidler | 7 |
| 5 | Aronian | 7 |
| 6 | Giri | 7 |
| 7 | Nakamura | 7 |
| 8 | Topalov | 4½ |

### Candidates Tournament, Berlin 2018

|   | Player | Points |
|---|---|---|
| 1 | Caruana | 9 |
| 2 | Mamedyarov | 8 |
| 3 | Karjakin | 8 |
| 4 | Ding | 7½ |
| 5 | Kramnik | 6½ |
| 6 | Grischuk | 6½ |
| 7 | So | 6 |
| 8 | Aronian | 4½ |

### Candidates Tournament, Yekaterinburg 2020–2021

|   | Player | Points |
|---|---|---|
| 1 | Nepomniachtchi | 8½ |
| 2 | Vachier-Lagrave | 8 |
| 3 | Giri | 7½ |
| 4 | Caruana | 7½ |
| 5 | Ding | 7 |
| 6 | Grischuk | 7 |
| 7 | Alekseenko | 5½ |
| 8 | Wang Hao | 5 |

The pandemic interrupted it for more than a year.

### Candidates Tournament, Madrid 2022

|   | Player | Points |
|---|---|---|
| 1 | Nepomniachtchi | 9½ |
| 2 | Ding | 8 |
| 3 | Radjabov | 7½ |
| 4 | Nakamura | 7½ |
| 5 | Caruana | 6½ |
| 6 | Firouzja | 6 |
| 7 | Duda | 5½ |
| 8 | Rapport | 5½ |

Carlsen gave up the title, so the first two, Nepomniachtchi and Ding, played for it.

### Candidates Tournament, Toronto 2024

|   | Player | Points |
|---|---|---|
| 1 | Gukesh | 9 |
| 2 | Nakamura | 8½ |
| 3 | Nepomniachtchi | 8½ |
| 4 | Caruana | 8½ |
| 5 | Praggnanandhaa | 7 |
| 6 | Vidit | 6 |
| 7 | Firouzja | 5 |
| 8 | Abasov | 3½ |

### Candidates Tournament, Cyprus 2026

|   | Player | Points |
|---|---|---|
| 1 | Sindarov | 10 |
| 2 | Giri | 8½ |
| 3 | Caruana | 7½ |
| 4 | Wei Yi | 7 |
| 5 | Nakamura | 6½ |
| 6 | Blübaum | 6 |
| 7 | Praggnanandhaa | 6 |
| 8 | Esipenko | 4½ |

### Candidates by matches

| Year | Winner | Final against | Score |
|---|---|---|---|
| 1965 | Boris Spassky | Mikhail Tal | 7–4 |
| 1968 | Boris Spassky | Viktor Korchnoi | 6½–3½ |
| 1971 | Bobby Fischer | Tigran Petrosian | 6½–2½ |
| 1974 | Anatoly Karpov | Viktor Korchnoi | 12½–11½ |
| 1977–1978 | Viktor Korchnoi | Boris Spassky | 10½–7½ |
| 1980–1981 | Viktor Korchnoi | Robert Hübner | 4½–3½ |
| 1984 | Garry Kasparov | Vasily Smyslov | 8½–4½ |
| 1987 | Anatoly Karpov | Andrei Sokolov | 7½–3½ |
| 1990 | Anatoly Karpov | Jan Timman | 6½–2½ |
| 1993 | Nigel Short | Jan Timman | 7½–5½ |
| 2011 | Boris Gelfand | Alexander Grischuk | 3½–2½ |

The score is that of the final. In 1974 and later cycles, whoever won it met the champion.

### Women's world championships

| Year | Place | Champion | Second |
|---|---|---|---|
| 1927 | London | Vera Menchik | Katarina Beskow |
| 1930 | Hamburg | Vera Menchik | Paula Wolf-Kalmar |
| 1931 | Prague | Vera Menchik | Paula Wolf-Kalmar |
| 1933 | Folkestone | Vera Menchik | Edith Charlotte Price |
| 1935 | Warsaw | Vera Menchik | Regina Gerlecka |
| 1937 | Semmering | Vera Menchik | Sonja Graf |
| 1937 | Stockholm | Vera Menchik | Clarice Benini |
| 1939 | Buenos Aires | Vera Menchik | Sonja Graf |
| 1950 | Moscow | Lyudmila Rudenko | Olga Rubtsova |
| 1953 | Moscow | Elisaveta Bykova | Lyudmila Rudenko |
| 1956 | Moscow | Olga Rubtsova | Elisaveta Bykova |
| 1958 | Moscow | Elisaveta Bykova | Olga Rubtsova |
| 1959 | Moscow | Elisaveta Bykova | Kira Zvorykina |
| 1962 | Moscow | Nona Gaprindashvili | Elisaveta Bykova |
| 1965 | Riga | Nona Gaprindashvili | Alla Kushnir |
| 1969 | Tbilisi, Moscow | Nona Gaprindashvili | Alla Kushnir |
| 1972 | Riga | Nona Gaprindashvili | Alla Kushnir |
| 1975 | Pitsunda, Tbilisi | Nona Gaprindashvili | Nana Alexandria |
| 1978 | Tbilisi | Maia Chiburdanidze | Nona Gaprindashvili |
| 1981 | Borjomi, Tbilisi | Maia Chiburdanidze | Nana Alexandria |
| 1984 | Volgograd | Maia Chiburdanidze | Irina Levitina |
| 1986 | Sofia | Maia Chiburdanidze | Elena Akhmilovskaya |
| 1988 | Telavi | Maia Chiburdanidze | Nana Ioseliani |
| 1991 | Manila | Xie Jun | Maia Chiburdanidze |
| 1993 | Monaco | Xie Jun | Nana Ioseliani |
| 1996 | Jaén | Susan Polgar | Xie Jun |
| 1999 | Kazan, Shenyang | Xie Jun | Alisa Galliamova |
| 2000 | New Delhi | Xie Jun | Qin Kanying |
| 2001 | Moscow | Zhu Chen | Alexandra Kosteniuk |
| 2004 | Elista | Antoaneta Stefanova | Ekaterina Kovalevskaya |
| 2006 | Yekaterinburg | Xu Yuhua | Alisa Galliamova |
| 2008 | Nalchik | Alexandra Kosteniuk | Hou Yifan |
| 2010 | Hatay | Hou Yifan | Ruan Lufei |
| 2011 | Tirana | Hou Yifan | Koneru Humpy |
| 2012 | Khanty-Mansiysk | Anna Ushenina | Antoaneta Stefanova |
| 2013 | Taizhou | Hou Yifan | Anna Ushenina |
| 2015 | Sochi | Mariya Muzychuk | Natalia Pogonina |
| 2016 | Lviv | Hou Yifan | Mariya Muzychuk |
| 2017 | Tehran | Tan Zhongyi | Anna Muzychuk |
| 2018 | Shanghai, Chongqing | Ju Wenjun | Tan Zhongyi |
| 2018 | Khanty-Mansiysk | Ju Wenjun | Kateryna Lagno |
| 2020 | Shanghai, Vladivostok | Ju Wenjun | Aleksandra Goryachkina |
| 2023 | Shanghai, Chongqing | Ju Wenjun | Lei Tingjie |
| 2025 | Shanghai, Chongqing | Ju Wenjun | Tan Zhongyi |

## Index

- [Adjournment](#adjournment)
- [Adolf Anderssen](#anderssen)
- [Albin Countergambit](#albin)
- [Alekhine's Defence](#alekhine-defence)
- [Alexander Alekhine](#alekhine)
- [Alexander Khalifman](#khalifman)
- [Algebraic notation](#algebraic)
- [Anastasia's mate](#anastasia)
- [Anatoly Karpov](#karpov)
- [Annotation symbols](#signs)
- [Arabian mate](#arabian)
- [Back-rank mate](#back-rank)
- [Backward pawn](#backward)
- [Bad bishop](#bad-bishop)
- [Basic checkmates](#basic-mates)
- [Battery](#battery)
- [Benko Gambit](#benko)
- [Berlin Defence](#berlin)
- [Bird's Opening](#bird)
- [Bishop](#bishop)
- [Bishop pair](#bishop-pair)
- [Bishop's Opening](#bishops-opening)
- [Blackburne Shilling Gambit](#blackburne-shilling)
- [Blindfold chess](#blindfold)
- [Blockade](#blockade)
- [Blunder](#blunder)
- [Board](#board)
- [Bobby Fischer](#fischer)
- [Boden's mate](#boden)
- [Boris Spassky](#spassky)
- [Budapest Gambit](#budapest)
- [Candidates Tournament](#candidates)
- [Caro-Kann Defence](#caro-kann)
- [Castling](#castling)
- [Catalan Opening](#catalan)
- [Centre](#centre)
- [Check](#check)
- [Checkmate](#checkmate)
- [Chess clock](#clock)
- [Chess engine](#engine)
- [Chess Olympiad](#olympiad)
- [Chess problem](#problem)
- [Chess960](#chess960)
- [Classical, rapid and blitz chess](#time-controls)
- [Clearance](#clearance)
- [Closed Games](#closed-games)
- [Combination](#combination)
- [Connected passed pawns](#connected)
- [Correspondence chess](#correspondence)
- [Counterplay](#counterplay)
- [Danish Gambit](#danish)
- [Decoy](#decoy)
- [Deflection](#deflection)
- [Descriptive notation](#descriptive)
- [Desperado](#desperado)
- [Development](#development)
- [Diagonal](#diagonal)
- [Ding Liren](#ding)
- [Discovered attack](#discovered)
- [Double check](#double-check)
- [Doubled pawns](#doubled)
- [Dragon Variation](#dragon)
- [Draw](#draw)
- [Dutch Defence](#dutch)
- [ECO code](#eco)
- [Elephant Trap](#elephant-trap)
- [Elo rating](#elo)
- [Emanuel Lasker](#lasker)
- [En passant](#en-passant)
- [En prise](#en-prise)
- [English Opening](#english)
- [Evans Gambit](#evans)
- [Evergreen Game](#evergreen)
- [FEN](#fen)
- [Fianchetto](#fianchetto)
- [FIDE](#fide)
- [Fifty-move rule](#fifty)
- [Figurine notation](#figurine)
- [File](#file)
- [Fingerfehler](#fingerfehler)
- [Flank openings](#flank)
- [Fool's mate](#fools)
- [Fork](#fork)
- [Fortress](#fortress)
- [Four Knights Game](#four-knights)
- [François-André Danican Philidor](#philidor)
- [French Defence](#french)
- [Fried Liver Attack](#fried-liver)
- [Gambit](#gambit)
- [Game of the Century](#century)
- [Garry Kasparov](#kasparov)
- [Grandmaster](#titles)
- [Greek gift](#greek-gift)
- [Grünfeld Defence](#grunfeld)
- [Gukesh Dommaraju](#gukesh)
- [Hanging pawns](#hanging-pawns)
- [Hypermodernism](#hypermodernism)
- [Immortal Game](#immortal)
- [Increment](#increment)
- [Initiative](#initiative)
- [Interference](#interference)
- [Interzonal Tournament](#interzonal)
- [Isolated pawn](#isolated)
- [Italian Game](#italian)
- [J'adoube](#adoube)
- [Javokhir Sindarov](#sindarov)
- [José Raúl Capablanca](#capablanca)
- [Kasparov's Immortal](#kasparov-topalov)
- [Key squares](#key-squares)
- [Kibitzer](#kibitzer)
- [King](#king)
- [King's Gambit](#kings-gambit)
- [King's Indian Defence](#kings-indian)
- [Kingside](#kingside)
- [Knight](#knight)
- [Kriegspiel](#kriegspiel)
- [Lasker Trap](#lasker-trap)
- [Lasker's double bishop sacrifice](#lasker-bauer)
- [Legal's mate](#legal)
- [London System](#london)
- [Long algebraic notation](#long-algebraic)
- [Lucena position](#lucena)
- [Luft](#luft)
- [Magnus Carlsen](#carlsen)
- [Marshall Attack](#marshall)
- [Max Euwe](#euwe)
- [Mikhail Botvinnik](#botvinnik)
- [Mikhail Tal](#tal)
- [Minority attack](#minority)
- [Modern Benoni](#benoni)
- [Mortimer Trap](#mortimer)
- [Najdorf Variation](#najdorf)
- [Nimzo-Indian Defence](#nimzo-indian)
- [Noah's Ark Trap](#noahs-ark)
- [Numeric notation](#icc)
- [Open Games](#open-games)
- [Open position](#open-game)
- [Opening theory](#theory)
- [Opera Game](#opera)
- [Opposite-coloured bishops](#opposite-bishops)
- [Opposition](#opposition)
- [Outpost](#outpost)
- [Overloading](#overload)
- [Overprotection](#overprotection)
- [Passed pawn](#passed)
- [Patzer](#patzer)
- [Paul Morphy](#morphy)
- [Pawn](#pawn)
- [Pawn chain](#chain)
- [Pawn majority](#majority)
- [Perpetual check](#perpetual)
- [Petrov Defence](#petrov)
- [PGN](#pgn)
- [Philidor Defence](#philidor-defence)
- [Philidor position](#philidor-position)
- [Pin](#pin)
- [Pirc Defence](#pirc)
- [Promotion](#promotion)
- [Prophylaxis](#prophylaxis)
- [Queen](#queen)
- [Queen's Gambit](#queens-gambit)
- [Queen's Gambit Accepted](#qga)
- [Queen's Gambit Declined](#qgd)
- [Queen's Indian Defence](#queens-indian)
- [Rank](#rank)
- [Removing the defender](#removing)
- [Resignation](#resign)
- [Réti manoeuvre](#reti)
- [Réti Opening](#reti-opening)
- [Réti–Tartakower](#reti-tartakower)
- [Rook](#rook)
- [Rook behind the passed pawn](#rook-behind)
- [Round-robin](#round-robin)
- [Rubinstein Trap](#rubinstein-trap)
- [Rule of the square](#square-rule)
- [Ruslan Ponomariov](#ponomariov)
- [Rustam Kasimdzhanov](#kasimdzhanov)
- [Ruy Lopez](#ruy-lopez)
- [Sacrifice](#sacrifice)
- [Scandinavian Defence](#scandinavian)
- [Scheveningen Variation](#scheveningen)
- [Scholar's mate](#scholars)
- [Scotch Game](#scotch)
- [Semi-Open Games](#semi-open)
- [Semi-Slav Defence](#semi-slav)
- [Siberian Trap](#siberian)
- [Sicilian Defence](#sicilian)
- [Simplification](#simplify)
- [Simultaneous exhibition](#simul)
- [Sitzfleisch](#sitzfleisch)
- [Skewer](#skewer)
- [Slav Defence](#slav)
- [Smith–Morra Gambit](#smith-morra)
- [Smothered mate](#smothered)
- [Space](#space)
- [Stalemate](#stalemate)
- [Study](#study)
- [Sveshnikov Variation](#sveshnikov)
- [Swiss system](#swiss)
- [Tarrasch Defence](#tarrasch-defence)
- [Tempo](#tempo)
- [The exchange](#exchange)
- [Threefold repetition](#threefold)
- [Tie-break](#tie-break)
- [Tigran Petrosian](#petrosian)
- [Time trouble](#zeitnot)
- [Touch-move](#touch-move)
- [Transposition](#transposition)
- [Triangulation](#triangulation)
- [Trompowsky Attack](#trompowsky)
- [Two Knights Defence](#two-knights)
- [Underpromotion](#underpromotion)
- [Value of the pieces](#exchange-values)
- [Variation](#variation)
- [Vasily Smyslov](#smyslov)
- [Veselin Topalov](#topalov)
- [Vienna Game](#vienna)
- [Viswanathan Anand](#anand)
- [Vladimir Kramnik](#kramnik)
- [Weak square](#weak-square)
- [Wilhelm Steinitz](#steinitz)
- [Winawer Variation](#winawer)
- [Windmill](#windmill)
- [Women's World Championship](#womens-championship)
- [World Chess Championship](#world-championship)
- [Wrong bishop](#wrong-bishop)
- [Zugzwang](#zugzwang)
- [Zwischenzug](#zwischenzug)

---

Results and dates checked with Wikipedia (CC BY-SA 4.0). Texts of this dictionary: Calibre Chess Viewer, GPL-3.0.
