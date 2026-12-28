# Diccionario de ajedrez

Los términos del ajedrez, las aperturas, celadas y partidas famosas, los campeones y cómo se gana el título.

## Reglas

<a id="board"></a>

### Tablero

*tablero de ajedrez*

El campo de juego: 64 casillas en ocho filas y ocho columnas, claras y oscuras alternadamente. Cada jugador tiene una casilla clara en la esquina derecha, h1 para las blancas y a8 para las negras.

![Tablero](boards/board.svg)

<a id="file"></a>

### Columna

Una columna de ocho casillas que va de un jugador al otro, nombrada con una letra de la a la h. Una columna abierta no tiene peones; una columna semiabierta no tiene peones de uno de los bandos. Las torres pertenecen a ellas.

<a id="rank"></a>

### Fila

*horizontal*

Una fila de ocho casillas de izquierda a derecha, numeradas del 1 al 8 contando desde el lado de las blancas.

<a id="diagonal"></a>

### Diagonal

Una línea de casillas de un mismo color que se tocan por sus vértices. Las más largas, a1–h8 y h1–a8, tienen ocho casillas.

<a id="centre"></a>

### Centro

Las casillas e4, d4, e5 y d5. Las piezas situadas en ellas alcanzan ambas alas, por lo que la mayoría de las aperturas son una lucha por esas casillas, con peones o con piezas que las atacan desde lejos.

<a id="king"></a>

### Rey

Se mueve una casilla en cualquier dirección y nunca puede pisar una casilla atacada. El juego gira en torno a él: quien da jaque mate al rey enemigo gana. En el final se convierte en una pieza combativa.

<a id="queen"></a>

### Dama

*reina*

La pieza más fuerte: se mueve como una torre y como un alfil, cualquier número de casillas. Vale aproximadamente nueve peones.

<a id="rook"></a>

### Torre

Se mueve cualquier número de casillas a lo largo de columnas y filas, y vale unos cinco peones. También participa en el enroque.

<a id="bishop"></a>

### Alfil

Se mueve cualquier número de casillas a lo largo de las diagonales, por lo que nunca abandona el color en el que se encuentra. Vale aproximadamente tres peones.

<a id="knight"></a>

### Caballo

Se mueve en L: dos casillas en una dirección y una hacia un lado. Es la única pieza que salta por encima de otras, y cada movimiento cambia el color de su casilla. Vale aproximadamente tres peones.

<a id="pawn"></a>

### Peón

Avanza una casilla, o dos desde su casilla inicial, y captura una casilla en diagonal hacia adelante. Nunca retrocede, de modo que sus movimientos configuran toda la partida.

<a id="exchange-values"></a>

### Valor de las piezas

Una escala aproximada para juzgar los cambios: peón 1, caballo 3, alfil 3, torre 5, dama 9. Al final decide la posición: un caballo activo puede ser mejor que una torre sin columna abierta.

<a id="castling"></a>

### Enroque

*enrocar*

El rey se mueve dos casillas hacia una torre y la torre salta al otro lado de él. Ninguno de los dos puede haberse movido antes, no puede haber ninguna pieza entre ellos y el rey no puede estar en jaque, ni atravesar una casilla atacada ni terminar en una. Se escribe O-O en el flanco de rey y O-O-O en el flanco de dama.

![Enroque](boards/castling.svg)

Sigue: 8.O-O O-O-O

<a id="en-passant"></a>

### Al paso

*captura al paso*

Cuando un peón avanza dos casillas y queda al lado de un peón enemigo, ese peón puede capturarlo como si hubiera avanzado solo una. El derecho dura una sola jugada.

![Al paso](boards/en-passant.svg)

Sigue: 1.d4 exd3

<a id="promotion"></a>

### Coronación

*promoción*

Un peón que alcanza la última fila se convierte en dama, torre, alfil o caballo en la misma jugada. Casi siempre es dama.

![Coronación](boards/promotion.svg)

Sigue: 1.e8=D

<a id="underpromotion"></a>

### Subpromoción

*promoción menor*

Coronar una pieza que no es la dama, porque un caballo da jaque o porque una dama dejaría al rival sin jugadas. Aquí el nuevo caballo da jaque y gana la dama.

![Subpromoción](boards/underpromotion.svg)

Sigue: 1.e8=C+ Rd7 2.Cxf6+

<a id="check"></a>

### Jaque

Ataque al rey. Debe responderse de inmediato: moviendo el rey, capturando a la pieza atacante o interponiendo una pieza.

<a id="checkmate"></a>

### Jaque mate

*mate*

Jaque que no se puede responder. Termina la partida.

![Jaque mate](boards/checkmate.svg)

Sigue: 1.Ta8#

<a id="stalemate"></a>

### Ahogado

*rey ahogado*

El jugador al que le toca mover no está en jaque y no tiene ninguna jugada legal. La partida es tablas, lo que salva muchos finales perdidos.

![Ahogado](boards/stalemate.svg)

<a id="draw"></a>

### Tablas

Una partida sin vencedor, medio punto para cada bando. Se produce por acuerdo, ahogado, repetición, regla de las cincuenta jugadas o falta de material para dar mate.

<a id="threefold"></a>

### Triple repetición

*repetición de jugadas*

Si la misma posición aparece tres veces con el mismo jugador en turno y las mismas jugadas posibles, ese jugador puede reclamar tablas. Con cinco veces, la partida termina por sí sola.

<a id="fifty"></a>

### Regla de las cincuenta jugadas

*regla de los 50 movimientos*

Un jugador puede reclamar tablas si en las últimas cincuenta jugadas de cada bando ningún peón se ha movido y no se ha capturado nada. Pasadas setenta y cinco, el árbitro da por terminada la partida.

<a id="perpetual"></a>

### Jaque perpetuo

*jaque continuo*

Una serie de jaques de los que el rey no puede escapar. Salva partidas que de otro modo estaban perdidas.

![Jaque perpetuo](boards/perpetual.svg)

Sigue: 1.De8+ Rh7 2.Dh5+ Rg8 3.De8+

<a id="resign"></a>

### Abandono

*abandonar*

Abandonar una partida que ya no se puede salvar. En el ajedrez no se captura al rey: quien pierde abandona o recibe jaque mate.

<a id="touch-move"></a>

### Pieza tocada, pieza movida

*pieza tocada*

El jugador que toca deliberadamente una pieza debe moverla, o capturarla si es del rival. Para colocar una pieza correctamente en su casilla se dice primero «compongo» o «j'adoube».

<a id="adoube"></a>

### J'adoube

*compongo*

Del francés «j'adoube» («ajusto»). Se dice antes de tocar una pieza únicamente para centrarla en su casilla, de modo que no se aplique la regla de pieza tocada, pieza movida.

## Notación

<a id="algebraic"></a>

### Notación algebraica

*sistema algebraico*

La forma de escribir las jugadas que se usa hoy. Cada casilla tiene un nombre, letra y número, y una jugada se escribe con la inicial de la pieza y la casilla a la que va: Cf3. Los peones no llevan inicial: e4. Una captura lleva una x, el jaque un + y el mate un #. Cuando dos piezas iguales pueden ir a la casilla, se añade la columna o la fila de la que procede: Cbd2, T1e2.

**1.e4 e5 2.Cf3 Cc6 3.Ab5**

![Notación algebraica](boards/algebraic.svg)

<a id="descriptive"></a>

### Notación descriptiva

*sistema descriptivo*

La forma de escribir de la mayoría de los libros ingleses y españoles hasta alrededor de 1980. Las columnas llevan el nombre de la pieza que se sitúa en ellas al inicio y cada jugador cuenta las filas desde su propio lado, de modo que cada casilla tiene dos nombres: el e4 de las blancas es P-K4 en inglés y P4R en español, y el e5 de las negras se escribe igual.

<a id="figurine"></a>

### Notación figurín

*notación con figuras*

La notación algebraica con un pequeño dibujo de la pieza en lugar de su inicial, de modo que se lee igual en todos los idiomas.

<a id="long-algebraic"></a>

### Notación algebraica larga

Anota tanto la casilla de la que sale la pieza como aquella a la que va: Cg1-f3. Es más larga y no deja lugar a dudas.

<a id="icc"></a>

### Notación numérica

*notación ICCF*

La notación del ajedrez por correspondencia entre países, solo con cifras: las columnas también se numeran, y 5254 equivale a e2–e4.

<a id="fen"></a>

### FEN

*notación Forsyth-Edwards*

Una línea de texto que describe una posición: las piezas fila por fila, a quién le toca mover, los derechos de enroque, la casilla de captura al paso y los contadores de jugadas. Los programas la usan para intercambiar posiciones.

<a id="pgn"></a>

### PGN

*notación portátil de partidas*

El formato de texto para partidas completas, con sus jugadores, evento y fecha, jugadas, variantes y comentarios. Cualquier programa de ajedrez lo lee.

<a id="signs"></a>

### Signos de comentario

*símbolos de evaluación*

Signos tras una jugada: ! buena, !! brillante, ? error, ?? error grave, !? interesante, ?! dudosa. Para las posiciones: = igualdad, += o ⩲ las blancas están ligeramente mejor, ± las blancas están mejor, +- las blancas ganan, y lo contrario para las negras.

<a id="variation"></a>

### Variante

*línea*

Serie de jugadas que podrían haberse jugado en lugar de las de la partida, o una rama con nombre de una apertura. Una subvariante es una rama de una variante.

## Táctica

<a id="fork"></a>

### Ataque doble

*doble ataque, horquilla*

Una pieza ataca a dos o más a la vez. Los caballos son los maestros en esto, y los peones también lo hacen.

![Ataque doble](boards/fork.svg)

Sigue: 1.Cxc7+ Rd7 2.Cxa8

<a id="pin"></a>

### Clavada

Una pieza no puede moverse, o no debe, porque descubriría otra más valiosa situada detrás. Si detrás está el rey, la clavada es absoluta y la pieza no puede abandonar legalmente la línea.

![Clavada](boards/pin.svg)

<a id="skewer"></a>

### Enfilada

*ataque a través, rayos X*

Una clavada al revés; la pieza valiosa está delante, tiene que moverse y la de detrás se pierde.

![Enfilada](boards/skewer.svg)

Sigue: 1...Rd5 2.Axb8

<a id="discovered"></a>

### Ataque a la descubierta

*jaque a la descubierta, descubierta*

Una pieza se aparta y abre la línea de otra situada detrás. Si la línea abierta da jaque, la pieza que se mueve puede hacer casi cualquier cosa, ya que el jaque debe responderse.

![Ataque a la descubierta](boards/discovered.svg)

Sigue: 1.Cc4+ Rd7 2.Cxa5

<a id="double-check"></a>

### Jaque doble

Un jaque descubierto en el que la pieza que se mueve también da jaque. Solo una jugada de rey puede responder a él.

![Jaque doble](boards/double-check.svg)

Sigue: 1.Cd6+

<a id="windmill"></a>

### Molino

Una torre y un alfil dan jaques directos y a la descubierta por turnos, y la torre captura algo cada vez. Torre se lo hizo a Lasker en Moscú en 1925.

![Molino](boards/windmill.svg)

Sigue: 1.Txf7+ Rg8 2.Tg7+ Rh8 3.Txb7+ Rg8 4.Tg7+ Rh8 5.Txa7+ Rg8 6.Txa8

<a id="deflection"></a>

### Desviación

Un defensor se ve obligado a abandonar la casilla o la línea que vigilaba. Aquí la dama negra vigila e8 y, si captura, la torre da mate.

![Desviación](boards/deflection.svg)

Sigue: 1.Dg4 Dxg4 2.Te8#

<a id="decoy"></a>

### Atracción

Un sacrificio que atrae una pieza, a menudo el rey, a una casilla donde está peor. Así venció Réti a Tartakower en Viena en 1910: la dama atrae al rey a un jaque doble.

**1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.Cxe4 Cf6 5.Dd3 e5 6.dxe5 Da5+ 7.Ad2 Dxe5 8.O-O-O Cxe4**

![Atracción](boards/decoy.svg)

Sigue: 9.Dd8+ Rxd8 10.Ag5+ Rc7 11.Ad8#

<a id="overload"></a>

### Sobrecarga

*pieza sobrecargada*

Una pieza tiene más de una tarea que defender. Cuando cumple una, falla en la otra.

<a id="interference"></a>

### Interferencia

*intercepción*

Se coloca una pieza entre una pieza enemiga y lo que esta defendía.

<a id="clearance"></a>

### Despeje

*desalojo*

Una pieza abandona una casilla o una línea, a menudo con un sacrificio, para que otra pueda utilizarla.

<a id="removing"></a>

### Eliminación de la defensa

*eliminación del defensor*

Se captura o se expulsa la pieza que defiende, y cae lo que defendía. Aquí solo el caballo protege h7.

![Eliminación de la defensa](boards/removing.svg)

Sigue: 1.Axf6 Dxf6 2.Dxh7#

<a id="zwischenzug"></a>

### Jugada intermedia

*zwischenzug*

En lugar de la jugada que todos esperan, normalmente una recaptura, se juega primero otra con una amenaza que debe ser respondida. La palabra es alemana y significa «jugada intermedia».

<a id="desperado"></a>

### Desesperado

*pieza desesperada*

Una pieza que está perdida de todos modos se vende lo más caro que puede.

<a id="sacrifice"></a>

### Sacrificio

Material entregado a propósito a cambio de algo que vale más: un ataque, tiempo, un mate. Un sacrificio real no puede calcularse hasta el final; uno fingido recupera su precio de inmediato.

<a id="combination"></a>

### Combinación

Una serie forzada de jugadas, generalmente con un sacrificio, que conduce a una ganancia clara.

<a id="back-rank"></a>

### Mate del pasillo

*mate en la última fila*

Una torre o una dama da mate en la última fila, donde el rey queda encerrado por sus propios peones. Un movimiento de peón que le abra una casilla al rey lo impide.

![Mate del pasillo](boards/back-rank.svg)

Sigue: 1.Txd8#

<a id="smothered"></a>

### Mate ahogado

*mate de la coz, mate de Philidor*

Un caballo da mate a un rey al que sus propias piezas dejan sin aire. La forma clásica entrega primero la dama.

![Mate ahogado](boards/smothered.svg)

Sigue: 1.Dc4+ Rh8 2.Cf7+ Rg8 3.Ch6+ Rh8 4.Dg8+ Txg8 5.Cf7#

<a id="arabian"></a>

### Mate árabe

*mate de los árabes*

La torre y el caballo dan mate al rey en la esquina: el caballo defiende a la torre y le quita la casilla libre.

![Mate árabe](boards/arabian.svg)

Sigue: 1.Th7#

<a id="anastasia"></a>

### Mate de Anastasia

Un caballo en e7 y una torre o una dama en la columna h dan mate a un rey en el borde. Toma su nombre de una novela de Wilhelm Heinse de 1803.

![Mate de Anastasia](boards/anastasia.svg)

Sigue: 1.Th4#

<a id="boden"></a>

### Mate de Boden

Dos alfiles en diagonales cruzadas dan mate a un rey que ha enrocado largo. Debe su nombre al inglés Samuel Boden.

![Mate de Boden](boards/boden.svg)

Sigue: 1.Aa6#

<a id="legal"></a>

### Mate de Legal

Las blancas permiten que les tomen la dama y dan mate con tres piezas menores. Legal, maestro de Philidor, lo jugó en París en el siglo XVIII.

**1.e4 e5 2.Cf3 d6 3.Ac4 Ag4 4.Cc3 g6 5.Cxe5 Axd1 6.Axf7+ Re7 7.Cd5#**

![Mate de Legal](boards/legal.svg)

<a id="scholars"></a>

### Mate pastor

*mate del pastor*

Mate en cuatro jugadas en f7. Una respuesta cuidadosa a la primera amenaza lo detiene, y entonces la dama prematura solo pierde tiempo.

**1.e4 e5 2.Ac4 Cc6 3.Dh5 Cf6 4.Dxf7#**

![Mate pastor](boards/scholars.svg)

<a id="fools"></a>

### Mate del loco

El mate más corto que existe, en dos jugadas, cuando las blancas abren la diagonal del propio rey.

**1.f3 e5 2.g4 Dh4#**

![Mate del loco](boards/fools.svg)

<a id="greek-gift"></a>

### Regalo griego

*sacrificio griego, sacrificio de alfil en h7*

Se entrega el alfil en h7 para desalojar al rey enrocado, y caballo y dama van a por él. Greco ya lo mostró en el siglo XVII.

![Regalo griego](boards/greek-gift.svg)

Sigue: 1.Axh7+ Rxh7 2.Cg5+ Rg8 3.Dh5

## Estrategia

<a id="battery"></a>

### Batería

Dos piezas que actúan sobre la misma línea, una detrás de la otra: dama y alfil en una diagonal, o dos torres en una columna.

<a id="initiative"></a>

### Iniciativa

Tiene la iniciativa el bando que formula las amenazas, y el otro debe responder. Vale material, pero se desvanece si no se aprovecha.

<a id="tempo"></a>

### Tiempo

*tempo*

Una jugada considerada como unidad de tiempo. Se gana un tiempo al desarrollar con amenaza y se pierde al mover dos veces la misma pieza sin necesidad.

<a id="development"></a>

### Desarrollo

Llevar las piezas desde sus casillas iniciales hasta donde resultan útiles. Quedarse atrás en el desarrollo es la causa habitual de las derrotas rápidas.

<a id="gambit"></a>

### Gambito

Una apertura que entrega un peón, o más, a cambio de un desarrollo rápido o del centro. La palabra proviene del italiano, donde significa hacer tropezar a alguien.

<a id="fianchetto"></a>

### Fianchetto

*flanqueto*

Se desarrolla un alfil en la diagonal larga desde b2, g2, b7 o g7, detrás de un peón avanzado una casilla. Sin ese alfil, las casillas que lo rodean se debilitan.

**1.Cf3 Cf6 2.g3 g6 3.Ag2 Ag7**

![Fianchetto](boards/fianchetto.svg)

<a id="outpost"></a>

### Puesto avanzado

*casilla fuerte*

Una casilla en territorio enemigo que ningún peón enemigo puede atacar, defendida por un peón propio. Un caballo allí suele valer una torre.

![Puesto avanzado](boards/outpost.svg)

<a id="weak-square"></a>

### Casilla débil

*agujero*

Casilla que ya no puede defenderse con peones. El enemigo instala allí sus piezas.

<a id="bad-bishop"></a>

### Alfil malo

Un alfil encerrado por sus propios peones, fijados en casillas de su color. El alfil bueno tiene sus peones en el color contrario.

![Alfil malo](boards/bad-bishop.svg)

<a id="bishop-pair"></a>

### Pareja de alfiles

Tener los dos alfiles frente a alfil y caballo o a dos caballos. Es una ventaja en las posiciones abiertas, donde dominan ambos colores.

<a id="opposite-bishops"></a>

### Alfiles de distinto color

*alfiles de diferente color, alfiles de color opuesto*

Cada bando tiene un alfil y se mueven por casillas de distinto color. Los finales suelen ser tablas incluso con dos peones de más; con más piezas favorecen al atacante.

<a id="doubled"></a>

### Peones doblados

Dos peones del mismo bando en la misma columna. Son difíciles de defender y de mover, pero abren columnas para las torres.

<a id="isolated"></a>

### Peón aislado

Un peón sin peones propios en las columnas contiguas, de modo que solo las piezas pueden defenderlo. El de d4 da espacio y ataque en el medio juego y es una debilidad en el final.

![Peón aislado](boards/isolated.svg)

<a id="backward"></a>

### Peón retrasado

Un peón cuyos vecinos se han adelantado y que no puede avanzar sin perderse. La casilla situada delante de él es un objetivo.

<a id="passed"></a>

### Peón pasado

Un peón que ningún peón enemigo puede detener en su camino hacia la coronación. Nimzowitsch lo llamó criminal y decía que debía mantenerse bajo llave.

![Peón pasado](boards/passed.svg)

<a id="connected"></a>

### Peones pasados ligados

*peones pasados unidos*

Dos peones pasados contiguos, que se defienden entre sí. En la sexta fila suelen imponerse a una torre.

<a id="majority"></a>

### Mayoría de peones

Más peones que el rival en un flanco. Bien avanzada, crea un peón pasado.

<a id="minority"></a>

### Ataque de minorías

Menos peones atacan más, para dejar uno débil entre ellos. El modelo es b2–b4–b5 en la variante del cambio del gambito de dama.

![Ataque de minorías](boards/minority.svg)

<a id="chain"></a>

### Cadena de peones

Peones que se defenden entre sí a lo largo de una diagonal. Se ataca en su base, la única que no tiene un peón que la defienda.

**1.e4 e6 2.d4 d5 3.e5 c5 4.c3**

![Cadena de peones](boards/chain.svg)

<a id="hanging-pawns"></a>

### Peones colgantes

Dos peones contiguos, normalmente en c y d, sin otros en las columnas vecinas. Dominan espacio y necesitan piezas que los defiendan.

<a id="blockade"></a>

### Bloqueo

Se coloca una pieza justo delante de un peón para detenerlo. El caballo es el que mejor lo hace. La idea procede de Nimzowitsch.

<a id="prophylaxis"></a>

### Profilaxis

Impedir lo que el rival pretende antes de seguir con el plan propio. Petrosian y Karpov fueron maestros en ello.

<a id="overprotection"></a>

### Sobreprotección

*sobredefensa*

Defender un punto importante más veces de las necesarias. Según Nimzowitsch, las piezas que lo hacen ganan en fuerza.

<a id="space"></a>

### Espacio

*ventaja de espacio*

Las casillas situadas detrás de los peones propios. Quien dispone de más espacio maniobra mejor; al otro bando le favorecen los cambios.

<a id="exchange"></a>

### Calidad

*ganar la calidad*

La diferencia entre una torre y una pieza menor. Entregar a propósito una torre por un alfil o un caballo es un sacrificio posicional de calidad, muy del gusto de Petrosian.

<a id="simplify"></a>

### Simplificación

La simplificación consiste en cambiar piezas para llegar a una posición más sencilla, sobre todo cuando se tiene material de más o se está bajo ataque.

<a id="open-game"></a>

### Posición abierta

*posición cerrada*

Las posiciones abiertas tienen pocos peones en el centro y favorecen a los alfiles y la rapidez. En las cerradas, los peones están bloqueados, y los caballos y los planes lentos funcionan mejor.

<a id="counterplay"></a>

### Contrajuego

Las amenazas que se crea el bando presionado, en lugar de limitarse a defenderse.

<a id="luft"></a>

### Luft

*ventana, casilla de escape*

Alemán para «aire»: un movimiento de peón delante del rey enrocado que le da una casilla y evita el mate en la primera fila.

<a id="en-prise"></a>

### En prise

*pieza colgada*

Del francés: se dice de una pieza que está atacada y no bien defendida, y que por tanto se puede capturar.

<a id="kingside"></a>

### Flanco de rey

*flanco de dama*

Las mitades del tablero: las columnas e a h, y a a d.

## Finales

<a id="opposition"></a>

### Oposición

Los reyes se enfrentan con una casilla entre ellos, y quien no tiene que mover lleva ventaja: el otro debe ceder el paso. Aquí, con las negras a mover, se pierde; con las blancas a mover, solo se hacen tablas.

![Oposición](boards/opposition.svg)

<a id="zugzwang"></a>

### Zugzwang

Cualquier jugada empeora la posición y, sin embargo, hay que mover. Decide muchos finales de peones. En el diagrama, quien tenga que mover pierde el peón y, con él, la partida. La palabra es alemana y significa «obligación de mover».

![Zugzwang](boards/zugzwang.svg)

<a id="square-rule"></a>

### Regla del cuadrado

Indica si un rey alcanza a un peón pasado. Traza un cuadrado desde el peón hasta la última fila: si el rey entra en él, llega a tiempo.

![Regla del cuadrado](boards/square-rule.svg)

<a id="triangulation"></a>

### Triangulación

El rey emplea tres jugadas en llegar a una casilla a la que podría llegar en dos, de modo que se obtiene la misma posición con el turno del otro bando.

<a id="key-squares"></a>

### Casillas críticas

*casillas clave*

Casillas que ganan si el rey llega a ellas. Para un peón en e4 son d6, e6 y f6.

![Casillas críticas](boards/key-squares.svg)

<a id="lucena"></a>

### Posición de Lucena

*construir un puente*

La victoria básica de torre y peón contra torre: el rey está delante del peón en la séptima fila, y la torre en la cuarta tiende un puente que lo protege de los jaques.

![Posición de Lucena](boards/lucena.svg)

Sigue: 1.Td1+ Re7 2.Td4 Ta1 3.Rc7 Tc1+ 4.Rb6 Tb1+ 5.Rc6 Tc1+ 6.Rb5 Tb1+ 7.Tb4

<a id="philidor-position"></a>

### Posición de Philidor

*defensa de Philidor en finales*

Las tablas básicas de torre contra torre y peón: la torre defensora se sitúa en la fila delante del peón hasta que este avanza, y luego da jaques desde detrás.

![Posición de Philidor](boards/philidor-position.svg)

<a id="reti"></a>

### Maniobra de Réti

*estudio de Réti*

Un rey se desplaza por una diagonal con dos objetivos a la vez: capturar un peón y ayudar al suyo. Richard Réti lo demostró en 1921 en un estudio que parece imposible.

![Maniobra de Réti](boards/reti.svg)

Sigue: 1.Rg7 h4 2.Rf6 Rb6 3.Re5 h3 4.Rd6 h2 5.c7

<a id="rook-behind"></a>

### Torre detrás del peón pasado

*regla de Tarrasch*

Las torres van detrás de los peones pasados, propios o del rival: cada paso del peón les da más espacio.

<a id="wrong-bishop"></a>

### Alfil malo para el peón de torre

*alfil de color equivocado*

Alfil y peón de torre no ganan si el alfil no controla la casilla de coronación y el rey enemigo llega a la esquina.

![Alfil malo para el peón de torre](boards/wrong-bishop.svg)

<a id="fortress"></a>

### Fortaleza

Una posición impenetrable, por mucho material extra que tenga el rival.

<a id="basic-mates"></a>

### Mates elementales

*mates básicos*

La dama, la torre, los dos alfiles o alfil y caballo, siempre con el rey, fuerzan el mate contra un rey solo. Dos caballos no pueden forzarlo.

![Mates elementales](boards/basic-mates.svg)

Sigue: 1.Dh8#

<a id="study"></a>

### Estudio

*estudio artístico*

Una posición compuesta con una única forma de ganar o hacer tablas, creada por su belleza.

<a id="problem"></a>

### Problema de ajedrez

Una posición compuesta en la que hay que dar mate en un número determinado de jugadas. La primera jugada, o clave, debe ser única y difícil de ver.

## Juego y torneos

<a id="blunder"></a>

### Error grave

*pifia*

Una jugada tan mala que cambia el resultado.

<a id="fingerfehler"></a>

### Fingerfehler

*error de dedo*

La mano juega algo distinto de lo que se había pensado. La palabra es alemana: «error del dedo».

<a id="patzer"></a>

### Patzer

*chambón*

Un jugador débil, dicho con cariño o sin él. De una palabra alemana que significa chapucero.

<a id="kibitzer"></a>

### Mirón

Alguien que observa una partida y hace comentarios sobre ella, a menudo sin que nadie se lo pida.

<a id="zeitnot"></a>

### Apuros de tiempo

*zeitnot*

Tener demasiadas jugadas por hacer y muy poco tiempo en el reloj.

<a id="clock"></a>

### Reloj de ajedrez

*caída de bandera*

Dos relojes unidos, de los que solo funciona el del jugador al que le toca mover. Quien se queda sin tiempo pierde, salvo que el rival no tenga con qué dar mate.

<a id="increment"></a>

### Incremento

*reloj Fischer*

Segundos que se añaden al reloj con cada jugada, para que nadie pierda una partida ganada por falta de tiempo. Bobby Fischer patentó un reloj que lo hacía.

<a id="time-controls"></a>

### Ajedrez clásico, rápido y relámpago

*blitz, relámpago*

Las modalidades según el tiempo de juego. Para la FIDE, el relámpago es de diez minutos o menos por jugador, el rápido es de más de diez y menos de sesenta, y el clásico es más largo. El bullet, de dos minutos o menos, se juega en internet.

<a id="elo"></a>

### Elo

*puntuación Elo*

Un número que mide la fuerza de un jugador, calculado a partir de sus resultados contra otros. Lo ideó Arpad Elo y la FIDE lo adoptó en 1970. Con 200 puntos más, se espera obtener unos tres puntos de cada cuatro.

<a id="titles"></a>

### Gran maestro

*maestro internacional, títulos de la FIDE*

La FIDE otorga títulos vitalicios, de mayor a menor: gran maestro (GM), maestro internacional (IM), maestro FIDE (FM) y candidato a maestro (CM), además de los títulos femeninos WGM, WIM, WFM y WCM. Para obtener el título de gran maestro se necesitan tres normas y una puntuación Elo de 2500.

<a id="round-robin"></a>

### Todos contra todos

*sistema de liga, round robin*

Un torneo en el que cada jugador se enfrenta a todos los demás, una o dos veces.

<a id="swiss"></a>

### Sistema suizo

Para muchos jugadores y pocas rondas: en cada ronda se enfrentan quienes tienen la misma puntuación, y nadie juega dos veces contra el mismo rival.

<a id="tie-break"></a>

### Desempate

*Sonneborn-Berger, Buchholz*

Lo que decide entre jugadores con los mismos puntos: partidas rápidas, o la suma de los puntos de sus rivales, como en los sistemas Buchholz y Sonneborn–Berger.

<a id="simul"></a>

### Simultáneas

*exhibición de simultáneas, partidas simultáneas*

Un jugador fuerte se enfrenta a muchos a la vez, yendo de tablero en tablero.

<a id="blindfold"></a>

### Ajedrez a la ciega

*partida a la ciega*

Jugar sin ver el tablero, solo con las jugadas dichas en voz alta. Philidor, Morphy, Pillsbury, Alekhine y Najdorf ofrecieron exhibiciones famosas.

<a id="correspondence"></a>

### Ajedrez por correspondencia

*ajedrez postal*

Ajedrez con días por jugada, por correo en el pasado y en servidores hoy en día.

<a id="adjournment"></a>

### Aplazamiento

*jugada secreta, jugada sellada*

Las partidas largas solían interrumpirse hasta otro día. El jugador al que le tocaba mover escribía la jugada siguiente y la guardaba en un sobre cerrado. Desapareció en los años noventa, a causa de los ordenadores.

<a id="theory"></a>

### Teoría de aperturas

*novedad teórica*

Lo que se conoce de las aperturas a partir de partidas y análisis. Una buena jugada que nunca se ha jugado es una novedad.

<a id="eco"></a>

### Código ECO

*Enciclopedia de Aperturas*

Una letra de la A a la E y dos cifras que nombran cada apertura: la Najdorf es de B90 a B99. Procede de la enciclopedia yugoslava de los años setenta.

<a id="transposition"></a>

### Transposición

*trasposición*

Llegar a una posición conocida con las jugadas en otro orden.

<a id="kriegspiel"></a>

### Kriegspiel

Una modalidad del ajedrez en la que cada jugador ve solo sus propias piezas y un árbitro indica qué movimientos son posibles.

<a id="chess960"></a>

### Ajedrez 960

*ajedrez aleatorio de Fischer, ajedrez Fischer*

La idea de Bobby Fischer de 1996: las piezas de la primera fila comienzan en uno de 960 órdenes, el mismo para ambos jugadores, de modo que las aperturas aprendidas de memoria no sirven.

<a id="engine"></a>

### Motor de ajedrez

*módulo, tablas de finales*

Un programa que calcula las mejores jugadas. Deep Blue derrotó a Kasparov en 1997, y hoy ningún humano puede competir con Stockfish. Las tablas de finales conocen el resultado exacto de toda posición con siete piezas o menos.

<a id="hypermodernism"></a>

### Hipermodernismo

*escuela hipermoderna*

La escuela de Réti, Nimzowitsch y Breyer en los años veinte: el centro también puede dominarse desde lejos, con piezas, y los peones del rival en él se convierten en objetivos.

<a id="sitzfleisch"></a>

### Sitzfleisch

La paciencia de permanecer sentado durante horas hasta que el rival se cansa. La palabra es alemana.

## Aperturas

<a id="open-games"></a>

### Juegos abiertos

*aperturas abiertas*

Los que comienzan con 1.e4 e5. Son los más antiguos: casi no se jugaba otra cosa hasta finales del siglo XIX, y conducen a un rápido desarrollo y a líneas abiertas.

**1.e4 e5**

![Juegos abiertos](boards/open-games.svg)

<a id="semi-open"></a>

### Juegos semiabiertos

*aperturas semiabiertas*

Aquellos en los que las negras responden a 1.e4 con algo distinto de 1...e5: la siciliana, la francesa, la Caro-Kann, la Pirc y otras.

<a id="closed-games"></a>

### Juegos cerrados

*aperturas cerradas*

Los que comienzan 1.d4 d5 y, en sentido amplio, todos los de 1.d4. El centro se abre más tarde que tras 1.e4 e5.

**1.d4 d5**

![Juegos cerrados](boards/closed-games.svg)

<a id="flank"></a>

### Aperturas de flanco

Las blancas comienzan por los flancos, con c4, Cf3, b3 o f4, y dejan los peones centrales para más tarde.

<a id="ruy-lopez"></a>

### Apertura española

*Ruy López, española*

Las blancas presionan sobre el caballo que defiende e5. El clérigo Ruy López de Segura lo estudió en su libro de 1561, y sigue siendo la prueba principal de 1...e5. La jugada 3...a6 de Morphy es la respuesta habitual.

**1.e4 e5 2.Cf3 Cc6 3.Ab5**

![Apertura española](boards/ruy-lopez.svg)

<a id="marshall"></a>

### Ataque Marshall

Las negras entregan un peón en la apertura española a cambio de un ataque duradero contra el rey. Frank Marshall lo jugó contra Capablanca en Nueva York en 1918 y perdió ante una defensa famosa.

**1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 Cf6 5.O-O Ae7 6.Te1 b5 7.Ab3 O-O 8.c3 d5**

![Ataque Marshall](boards/marshall.svg)

<a id="berlin"></a>

### Defensa berlinesa

Una respuesta sólida a la apertura española que a menudo desemboca de inmediato en un final sin damas. Kramnik la empleó en 2000 para arrebatarle el título a Kasparov, que no ganó ni una sola partida.

**1.e4 e5 2.Cf3 Cc6 3.Ab5 Cf6 4.O-O Cxe4 5.d4 Cd6 6.Axc6 dxc6 7.dxe5 Cf5 8.Dxd8+ Rxd8**

![Defensa berlinesa](boards/berlin.svg)

<a id="italian"></a>

### Apertura italiana

*giuoco piano*

El alfil apunta a f7, el punto más débil de las negras. Es una de las aperturas más antiguas que se conocen, ya la jugaba Greco, y vuelve a ser popular entre los mejores jugadores en su forma lenta con d3.

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5**

![Apertura italiana](boards/italian.svg)

<a id="evans"></a>

### Gambito Evans

Las blancas entregan el peón b para ganar tiempo y construir un centro fuerte. El capitán de mar galés William Evans lo ideó en la década de 1820. La Siempreviva comenzó así.

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5 4.b4**

![Gambito Evans](boards/evans.svg)

<a id="two-knights"></a>

### Defensa de los dos caballos

Las negras atacan e4 en lugar de copiar el alfil. Las blancas pueden ir directamente a por f7 con 4.Cg5, y entonces las negras entregan un peón a cambio de un juego rápido.

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6**

![Defensa de los dos caballos](boards/two-knights.svg)

<a id="fried-liver"></a>

### Ataque Fegatello

*fegatello, ataque del hígado frito*

Las blancas entregan un caballo en f7 y atraen al rey negro al centro del tablero. El nombre es italiano.

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Cf6 4.Cg5 d5 5.exd5 Cxd5 6.Cxf7**

![Ataque Fegatello](boards/fried-liver.svg)

<a id="scotch"></a>

### Apertura escocesa

*escocesa*

Las blancas abren el centro de inmediato. Debe su nombre a un match por correspondencia entre Edimburgo y Londres que comenzó en 1824. Kasparov lo recuperó en 1990.

**1.e4 e5 2.Cf3 Cc6 3.d4 exd4 4.Cxd4**

![Apertura escocesa](boards/scotch.svg)

<a id="four-knights"></a>

### Apertura de los cuatro caballos

Ambos bandos desarrollan primero sus dos caballos. Sólida y simétrica.

**1.e4 e5 2.Cf3 Cc6 3.Cc3 Cf6**

![Apertura de los cuatro caballos](boards/four-knights.svg)

<a id="petrov"></a>

### Defensa Petrov

*defensa rusa*

Las negras no defienden e5, sino que atacan a su vez e4. Tiene fama de segura. Tras 3.Cxe5, las negras deben jugar 3...d6 antes de capturar en e4.

**1.e4 e5 2.Cf3 Cf6**

![Defensa Petrov](boards/petrov.svg)

<a id="philidor-defence"></a>

### Defensa Philidor

Sólida, aunque algo estrecha, pues encierra al alfil del rey. Philidor la recomendó en el siglo XVIII.

**1.e4 e5 2.Cf3 d6**

![Defensa Philidor](boards/philidor-defence.svg)

<a id="kings-gambit"></a>

### Gambito de rey

Las blancas entregan un peón para abrir la columna f y dominar el centro. Reinó en el siglo XIX romántico, y la partida inmortal comenzó con él.

**1.e4 e5 2.f4**

![Gambito de rey](boards/kings-gambit.svg)

<a id="vienna"></a>

### Apertura vienesa

Las blancas desarrollan primero el caballo de dama y reservan f4.

**1.e4 e5 2.Cc3**

![Apertura vienesa](boards/vienna.svg)

<a id="bishops-opening"></a>

### Apertura de alfil

El alfil sale antes que el caballo, a menudo para llegar a la apertura italiana evitando la Petrov.

**1.e4 e5 2.Ac4**

![Apertura de alfil](boards/bishops-opening.svg)

<a id="danish"></a>

### Gambito danés

Las blancas entregan dos peones a cambio de dos alfiles que apuntan al rey negro.

**1.e4 e5 2.d4 exd4 3.c3 dxc3 4.Ac4 cxb2 5.Axb2**

![Gambito danés](boards/danish.svg)

<a id="sicilian"></a>

### Defensa siciliana

*siciliana*

La respuesta más jugada a 1.e4. Las negras luchan por d4 con un peón de flanco, y la posición deja de ser simétrica desde la primera jugada, de modo que ambos bandos juegan a ganar.

**1.e4 c5**

![Defensa siciliana](boards/sicilian.svg)

<a id="najdorf"></a>

### Variante Najdorf

*Najdorf*

La línea más famosa de la siciliana. La pequeña jugada 5...a6 le quita b5 a las blancas y prepara ...e5 o ...b5. Lleva el nombre de Miguel Najdorf y fue el arma de Fischer y Kasparov.

**1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 a6**

![Variante Najdorf](boards/najdorf.svg)

<a id="dragon"></a>

### Variante del Dragón

*Dragón*

El alfil negro va a g7 y domina toda la diagonal. Con enroques en alas opuestas, ambos bandos atacan y un tiempo decide.

**1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 g6**

![Variante del Dragón](boards/dragon.svg)

<a id="scheveningen"></a>

### Variante Scheveningen

Las negras mantienen un centro pequeño y flexible con peones en d6 y e6. Debe su nombre a una ciudad costera neerlandesa donde se celebró un torneo en 1923.

**1.e4 c5 2.Cf3 d6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 e6**

![Variante Scheveningen](boards/scheveningen.svg)

<a id="sveshnikov"></a>

### Variante Sveshnikov

*variante Pelikan*

Las negras aceptan un agujero en d5 a cambio de piezas activas. Yevgeny Sveshnikov demostró en la década de 1970 que era buena, y Carlsen la empleó en su match de 2018.

**1.e4 c5 2.Cf3 Cc6 3.d4 cxd4 4.Cxd4 Cf6 5.Cc3 e5**

![Variante Sveshnikov](boards/sveshnikov.svg)

<a id="smith-morra"></a>

### Gambito Morra

*gambito Smith-Morra*

Las blancas entregan un peón contra la siciliana a cambio de columnas abiertas y un desarrollo rápido.

**1.e4 c5 2.d4 cxd4 3.c3**

![Gambito Morra](boards/smith-morra.svg)

<a id="french"></a>

### Defensa francesa

*francesa*

Las negras construyen una cadena sólida y atacan el centro blanco con ...c5. El precio es el alfil de c8, encerrado por su propio peón de e6. Debe su nombre a un match por correspondencia entre París y Londres, iniciado en 1834.

**1.e4 e6 2.d4 d5**

![Defensa francesa](boards/french.svg)

<a id="winawer"></a>

### Variante Winawer

Las negras clavan el caballo de c3 y doblan los peones de las blancas, a cambio del alfil de casillas oscuras. La línea más aguda de la francesa.

**1.e4 e6 2.d4 d5 3.Cc3 Ab4**

![Variante Winawer](boards/winawer.svg)

<a id="caro-kann"></a>

### Defensa Caro-Kann

*Caro-Kann*

Tan sólida como la francesa, pero el alfil de c8 tiene libertad para salir. Lleva el nombre de Horatio Caro y Marcus Kann, que la estudiaron en 1886. Capablanca, Petrosian y Karpov la jugaron.

**1.e4 c6 2.d4 d5**

![Defensa Caro-Kann](boards/caro-kann.svg)

<a id="pirc"></a>

### Defensa Pirc

*defensa moderna*

Las negras permiten que las blancas ocupen el centro y lo atacan después desde g7. La defensa moderna es la misma idea con ...g6 en la primera jugada.

**1.e4 d6 2.d4 Cf6 3.Cc3 g6**

![Defensa Pirc](boards/pirc.svg)

<a id="scandinavian"></a>

### Defensa escandinava

*escandinava*

Las negras atacan e4 de inmediato. La dama sale pronto y pierde un tiempo, pero la posición es sencilla y sólida. Ya aparece en un poema de Valencia de hacia 1475, la partida más antigua conocida con las reglas modernas.

**1.e4 d5 2.exd5 Dxd5 3.Cc3 Da5**

![Defensa escandinava](boards/scandinavian.svg)

<a id="alekhine-defence"></a>

### Defensa Alekhine

Las negras invitan a los peones blancos a avanzar para atacarlos después. Alekhine la empleó en Budapest en 1921.

**1.e4 Cf6 2.e5 Cd5**

![Defensa Alekhine](boards/alekhine-defence.svg)

<a id="queens-gambit"></a>

### Gambito de dama

Las blancas ofrecen un peón, que puede recuperarse, para apartar del centro el peón de las negras. Es una de las aperturas más antiguas y sigue siendo una de las más sólidas.

**1.d4 d5 2.c4**

![Gambito de dama](boards/queens-gambit.svg)

<a id="qga"></a>

### Gambito de dama aceptado

Las negras capturan el peón, ceden el centro y contraatacan con ...c5. Aferrarse al peón suele acabar mal.

**1.d4 d5 2.c4 dxc4**

![Gambito de dama aceptado](boards/qga.svg)

<a id="qgd"></a>

### Gambito de dama rehusado

*gambito de dama declinado, defensa ortodoxa*

Las negras defienden d5 con ...e6. Sólida, con el alfil de c8 como único problema. En el match entre Capablanca y Alekhine de 1927 se jugó en 32 de las 34 partidas.

**1.d4 d5 2.c4 e6**

![Gambito de dama rehusado](boards/qgd.svg)

<a id="slav"></a>

### Defensa eslava

*eslava*

Las negras defienden d5 con ...c6 y no encierran a su alfil en c8.

**1.d4 d5 2.c4 c6**

![Defensa eslava](boards/slav.svg)

<a id="semi-slav"></a>

### Defensa semieslava

*semieslava, variante Merano*

Peones en c6 y e6. Lleva a algunas de las posiciones más agudas de todas, como las variantes Botvinnik y Merano.

**1.d4 d5 2.c4 c6 3.Cf3 Cf6 4.Cc3 e6**

![Defensa semieslava](boards/semi-slav.svg)

<a id="tarrasch-defence"></a>

### Defensa Tarrasch

Las negras aceptan un peón aislado en d5 a cambio de tener piezas libres. Siegbert Tarrasch sostenía que era la única respuesta correcta al gambito de dama.

**1.d4 d5 2.c4 e6 3.Cc3 c5**

![Defensa Tarrasch](boards/tarrasch-defence.svg)

<a id="albin"></a>

### Contragambito Albin

Las negras entregan un peón para plantar otro en d4. Esconde una de las celadas más conocidas, la de Lasker.

**1.d4 d5 2.c4 e5 3.dxe5 d4**

![Contragambito Albin](boards/albin.svg)

<a id="catalan"></a>

### Apertura catalana

*catalana*

Un gambito de dama con el alfil en g2, desde donde presiona sobre el flanco de dama. Tartakower le dio su nombre en el torneo de Barcelona de 1929.

**1.d4 Cf6 2.c4 e6 3.g3**

![Apertura catalana](boards/catalan.svg)

<a id="kings-indian"></a>

### Defensa india de rey

*india de rey*

Las negras dejan que las blancas construyan un centro amplio y luego lo atacan, a menudo con una tormenta de peones contra el rey. Bronstein, Fischer y Kasparov la hicieron famosa.

**1.d4 Cf6 2.c4 g6 3.Cc3 Ag7 4.e4 d6**

![Defensa india de rey](boards/kings-indian.svg)

<a id="nimzo-indian"></a>

### Defensa nimzoindia

*nimzoindia, defensa Nimzo-India*

Las negras clavan el caballo blanco y así luchan por e4 sin mover un peón central. Es una de las respuestas más respetadas a 1.d4.

**1.d4 Cf6 2.c4 e6 3.Cc3 Ab4**

![Defensa nimzoindia](boards/nimzo-indian.svg)

<a id="queens-indian"></a>

### Defensa india de dama

*india de dama*

El alfil de b7 vigila e4. Es el compañero de la defensa nimzoindia cuando las blancas la evitan con 3.Cf3.

**1.d4 Cf6 2.c4 e6 3.Cf3 b6**

![Defensa india de dama](boards/queens-indian.svg)

<a id="grunfeld"></a>

### Defensa Grünfeld

*Grünfeld*

Las negras ceden a las blancas todo el centro para atacarlo con piezas y ...c5. Ernst Grünfeld la puso en práctica en 1922. En la partida del siglo, Fischer la jugó a los trece años.

**1.d4 Cf6 2.c4 g6 3.Cc3 d5**

![Defensa Grünfeld](boards/grunfeld.svg)

<a id="benoni"></a>

### Defensa Benoni

*Benoni moderna*

Una estructura desequilibrada: las negras tienen más peones en el flanco de dama y las blancas en el centro. A Tal le gustaba.

**1.d4 Cf6 2.c4 c5 3.d5 e6 4.Cc3 exd5 5.cxd5 d6**

![Defensa Benoni](boards/benoni.svg)

<a id="benko"></a>

### Gambito Benko

*gambito Volga*

Las negras entregan un peón a cambio de dos columnas abiertas en el flanco de dama. La presión se prolonga hasta el final.

**1.d4 Cf6 2.c4 c5 3.d5 b5**

![Gambito Benko](boards/benko.svg)

<a id="budapest"></a>

### Gambito Budapest

Las negras entregan un peón que casi siempre se recupera, con un desarrollo rápido.

**1.d4 Cf6 2.c4 e5**

![Gambito Budapest](boards/budapest.svg)

<a id="dutch"></a>

### Defensa holandesa

*holandesa*

Las negras controlan e4 desde la primera jugada a costa de debilitar un poco al rey. Sus planteamientos más conocidos son la Stonewall (muro de piedra) y la Leningrado.

**1.d4 f5**

![Defensa holandesa](boards/dutch.svg)

<a id="london"></a>

### Sistema Londres

Las blancas llevan el alfil a f4 y construyen la misma posición contra casi cualquier cosa. Es fácil de aprender y popular en todos los niveles.

**1.d4 d5 2.Af4 Cf6 3.e3**

![Sistema Londres](boards/london.svg)

<a id="trompowsky"></a>

### Ataque Trompowsky

Las blancas van a por el caballo en la segunda jugada y sacan la partida de la teoría. Debe su nombre al brasileño Octávio Trompowsky.

**1.d4 Cf6 2.Ag5**

![Ataque Trompowsky](boards/trompowsky.svg)

<a id="english"></a>

### Apertura inglesa

*inglesa*

Las blancas luchan por d5 desde el flanco. Howard Staunton la jugó en 1843 contra Saint-Amant, y de ahí le viene el nombre.

**1.c4**

![Apertura inglesa](boards/english.svg)

<a id="reti-opening"></a>

### Apertura Réti

*sistema Réti*

Las blancas atacan el centro desde lejos, sin ocuparlo. Con esta apertura, Réti derrotó a Capablanca en Nueva York en 1924, su primera derrota en ocho años.

**1.Cf3 d5 2.c4**

![Apertura Réti](boards/reti-opening.svg)

<a id="bird"></a>

### Apertura Bird

La defensa holandesa con una jugada más. Henry Bird la jugó durante décadas.

**1.f4**

![Apertura Bird](boards/bird.svg)

## Celadas

<a id="elephant-trap"></a>

### Celada del elefante

En el gambito de dama rehusado, las blancas creen que el caballo clavado en f6 no puede moverse y ganan un peón. Sí puede: el alfil de b4 da jaque y las negras acaban con una pieza de más.

**1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Ag5 Cbd7 5.cxd5 exd5 6.Cxd5**

![Celada del elefante](boards/elephant-trap.svg)

Sigue: 6...Cxd5 7.Axd8 Ab4+ 8.Dd2 Axd2+ 9.Rxd2 Rxd8

<a id="lasker-trap"></a>

### Celada de Lasker

En el contragambito Albin, una captura natural de las blancas permite que un peón llegue a f2 y corone a caballo con jaque.

**1.d4 d5 2.c4 e5 3.dxe5 d4 4.e3 Ab4+ 5.Ad2 dxe3 6.Axb4**

![Celada de Lasker](boards/lasker-trap.svg)

Sigue: 6...exf2+ 7.Re2 fxg1=C+ 8.Re1 Dh4+

<a id="noahs-ark"></a>

### Celada del Arca de Noé

En la apertura española, los peones negros encierran al alfil blanco en b3 y lo ganan. Tan vieja como el Arca, solían decir.

**1.e4 e5 2.Cf3 Cc6 3.Ab5 a6 4.Aa4 d6 5.d4 b5 6.Ab3 Cxd4 7.Cxd4 exd4 8.Dxd4**

![Celada del Arca de Noé](boards/noahs-ark.svg)

Sigue: 8...c5 9.Dd5 Ae6 10.Dc6+ Ad7 11.Dd5 c4

<a id="blackburne-shilling"></a>

### Celada de Blackburne

*gambito del chelín*

Las blancas capturan el peón de e5 que las negras dejan a propósito, y reciben mate en mitad del tablero. Dicen que Blackburne se ganaba así sus chelines.

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Cd4 4.Cxe5**

![Celada de Blackburne](boards/blackburne-shilling.svg)

Sigue: 4...Dg5 5.Cxf7 Dxg2 6.Tf1 Dxe4+ 7.Ae2 Cf3#

<a id="siberian"></a>

### Celada siberiana

En el gambito Morra, las negras amenazan mate en h2 y, si las blancas no lo ven, ganan la dama.

**1.e4 c5 2.d4 cxd4 3.c3 dxc3 4.Cxc3 Cc6 5.Cf3 e6 6.Ac4 Dc7 7.De2 Cf6 8.O-O Cg4 9.h3**

![Celada siberiana](boards/siberian.svg)

Sigue: 9...Cd4

<a id="rubinstein-trap"></a>

### Celada de Rubinstein

En la defensa ortodoxa, las blancas ganan un peón con una pequeña combinación en d5, porque la dama negra no tiene adónde ir. Rubinstein cayó en ella dos veces, en 1928 y 1930.

**1.d4 d5 2.c4 e6 3.Cc3 Cf6 4.Ag5 Ae7 5.e3 O-O 6.Cf3 Cbd7 7.Tc1 c6 8.Ad3 a6 9.cxd5 exd5 10.O-O Te8 11.Db3 h6 12.Af4 Ch5**

![Celada de Rubinstein](boards/rubinstein-trap.svg)

Sigue: 13.Cxd5 Cxf4 14.Cxf4

<a id="mortimer"></a>

### Celada de Mortimer

En la defensa berlinesa, las blancas capturan el peón de e5 y pierden una pieza: las negras atacan caballo y alfil, y si el caballo se marcha, un jaque en a5 se lleva la otra.

**1.e4 e5 2.Cf3 Cc6 3.Ab5 Cf6 4.d3 Ce7 5.Cxe5**

![Celada de Mortimer](boards/mortimer.svg)

Sigue: 5...c6 6.Ac4 Da5+ 7.Cc3 Dxe5

## Partidas famosas

<a id="immortal"></a>

### La Inmortal

*partida inmortal*

*Adolf Anderssen – Lionel Kieseritzky, Londres 1851*

Anderssen entregó ambas torres, un alfil y la dama, y dio mate con tres piezas menores. Fue una partida amistosa, jugada en Londres en 1851, al margen del primer torneo internacional.

**1.e4 e5 2.f4 exf4 3.Ac4 Dh4+ 4.Rf1 b5 5.Axb5 Cf6 6.Cf3 Dh6 7.d3 Ch5 8.Ch4 Dg5 9.Cf5 c6 10.g4 Cf6 11.Tg1 cxb5 12.h4 Dg6 13.h5 Dg5 14.Df3 Cg8 15.Axf4 Df6 16.Cc3 Ac5 17.Cd5 Dxb2 18.Ad6 Axg1 19.e5 Dxa1+ 20.Re2 Ca6 21.Cxg7+ Rd8 22.Df6+ Cxf6 23.Ae7# 1-0**

![La Inmortal](boards/immortal.svg)

<a id="evergreen"></a>

### La Siempreviva

*partida siempreviva*

*Adolf Anderssen – Jean Dufresne, Berlín 1852*

Un gambito Evans que termina con un sacrificio de dama y un mate con dos alfiles. Steinitz lo llamó «la Siempreviva en la corona de laurel de Anderssen».

**1.e4 e5 2.Cf3 Cc6 3.Ac4 Ac5 4.b4 Axb4 5.c3 Aa5 6.d4 exd4 7.O-O d3 8.Db3 Df6 9.e5 Dg6 10.Te1 Cge7 11.Aa3 b5 12.Dxb5 Tb8 13.Da4 Ab6 14.Cbd2 Ab7 15.Ce4 Df5 16.Axd3 Dh5 17.Cf6+ gxf6 18.exf6 Tg8 19.Tad1 Dxf3 20.Txe7+ Cxe7 21.Dxd7+ Rxd7 22.Af5+ Re8 23.Ad7+ Rf8 24.Axe7# 1-0**

![La Siempreviva](boards/evergreen.svg)

<a id="opera"></a>

### Partida de la ópera

*Paul Morphy – duque de Brunswick y conde Isouard, París 1858*

Morphy la jugó en un palco de la ópera de París contra dos nobles que consultaban entre sí. Es la mejor lección que existe sobre el desarrollo: todas las piezas participan.

**1.e4 e5 2.Cf3 d6 3.d4 Ag4 4.dxe5 Axf3 5.Dxf3 dxe5 6.Ac4 Cf6 7.Db3 De7 8.Cc3 c6 9.Ag5 b5 10.Cxb5 cxb5 11.Axb5+ Cbd7 12.O-O-O Td8 13.Txd7 Txd7 14.Td1 De6 15.Axd7+ Cxd7 16.Db8+ Cxb8 17.Td8# 1-0**

![Partida de la ópera](boards/opera.svg)

<a id="reti-tartakower"></a>

### Réti–Tartakower

*Richard Réti – Savielly Tartakower, Viena 1910*

Mate en once jugadas con jaque doble, la más breve de las partidas famosas.

**1.e4 c6 2.d4 d5 3.Cc3 dxe4 4.Cxe4 Cf6 5.Dd3 e5 6.dxe5 Da5+ 7.Ad2 Dxe5 8.O-O-O Cxe4 9.Dd8+ Rxd8 10.Ag5+ Rc7 11.Ad8# 1-0**

![Réti–Tartakower](boards/reti-tartakower.svg)

<a id="lasker-bauer"></a>

### Doble sacrificio de alfiles de Lasker

*Emanuel Lasker – Johann Bauer, Ámsterdam 1889*

La primera partida famosa en la que se sacrifican ambos alfiles en h7 y g7 para desproteger al rey enrocado.

**1.f4 d5 2.e3 Cf6 3.b3 e6 4.Ab2 Ae7 5.Ad3 b6 6.Cf3 Ab7 7.Cc3 Cbd7 8.O-O O-O 9.Ce2 c5 10.Cg3 Dc7 11.Ce5 Cxe5 12.Axe5 Dc6 13.De2 a6 14.Ch5 Cxh5 15.Axh7+ Rxh7 16.Dxh5+ Rg8 17.Axg7 Rxg7 18.Dg4+ Rh7 19.Tf3 e5 20.Th3+ Dh6 21.Txh6+ Rxh6 22.Dd7 Af6 23.Dxb7 Rg7 24.Tf1 Tab8 25.Dd7 Tfd8 26.Dg4+ Rf8 27.fxe5 Ag7 28.e6 Tb7 29.Dg6 f6 30.Txf6+ Axf6 31.Dxf6+ Re8 32.Dh8+ Re7 33.Dg7+ 1-0**

![Doble sacrificio de alfiles de Lasker](boards/lasker-bauer.svg)

<a id="century"></a>

### Partida del siglo

*Donald Byrne – Robert James Fischer, Nueva York 1956*

Bobby Fischer, con trece años, entregó su dama y un molino se llevó todo lo demás. El nombre proviene de Hans Kmoch.

**1.Cf3 Cf6 2.c4 g6 3.Cc3 Ag7 4.d4 O-O 5.Af4 d5 6.Db3 dxc4 7.Dxc4 c6 8.e4 Cbd7 9.Td1 Cb6 10.Dc5 Ag4 11.Ag5 Ca4 12.Da3 Cxc3 13.bxc3 Cxe4 14.Axe7 Db6 15.Ac4 Cxc3 16.Ac5 Tfe8+ 17.Rf1 Ae6 18.Axb6 Axc4+ 19.Rg1 Ce2+ 20.Rf1 Cxd4+ 21.Rg1 Ce2+ 22.Rf1 Cc3+ 23.Rg1 axb6 24.Db4 Ta4 25.Dxb6 Cxd1 26.h3 Txa2 27.Rh2 Cxf2 28.Te1 Txe1 29.Dd8+ Af8 30.Cxe1 Ad5 31.Cf3 Ce4 32.Db8 b5 33.h4 h5 34.Ce5 Rg7 35.Rg1 Ac5+ 36.Rf1 Cg3+ 37.Re1 Ab4+ 38.Rd1 Ab3+ 39.Rc1 Ce2+ 40.Rb1 Cc3+ 41.Rc1 Tc2# 0-1**

![Partida del siglo](boards/century.svg)

<a id="kasparov-topalov"></a>

### La Inmortal de Kasparov

*Garry Kasparov – Veselin Topalov, Wijk aan Zee 1999*

Una torre entregada en d4 arrastra al rey negro por todo el tablero hasta la primera fila.

**1.e4 d6 2.d4 Cf6 3.Cc3 g6 4.Ae3 Ag7 5.Dd2 c6 6.f3 b5 7.Cge2 Cbd7 8.Ah6 Axh6 9.Dxh6 Ab7 10.a3 e5 11.O-O-O De7 12.Rb1 a6 13.Cc1 O-O-O 14.Cb3 exd4 15.Txd4 c5 16.Td1 Cb6 17.g3 Rb8 18.Ca5 Aa8 19.Ah3 d5 20.Df4+ Ra7 21.The1 d4 22.Cd5 Cbxd5 23.exd5 Dd6 24.Txd4 cxd4 25.Te7+ Rb6 26.Dxd4+ Rxa5 27.b4+ Ra4 28.Dc3 Dxd5 29.Ta7 Ab7 30.Txb7 Dc4 31.Dxf6 Rxa3 32.Dxa6+ Rxb4 33.c3+ Rxc3 34.Da1+ Rd2 35.Db2+ Rd1 36.Af1 Td2 37.Td7 Txd7 38.Axc4 bxc4 39.Dxh8 Td3 40.Da8 c3 41.Da4+ Re1 42.f4 f5 43.Rc1 Td2 44.Da7 1-0**

![La Inmortal de Kasparov](boards/kasparov-topalov.svg)

## El campeonato

<a id="world-championship"></a>

### Campeonato mundial de ajedrez

*campeonato del mundo, Campeonato Mundial*

El match por el título de mejor jugador del mundo. El primero que ambos jugadores aceptaron llamar así fue el de Steinitz y Zukertort en 1886. Hasta 1946 el campeón elegía al rival y las condiciones. Al morir Alekhine como campeón, la FIDE se hizo cargo: en 1948 celebró un torneo de cinco jugadores, y a partir de entonces un ciclo de competiciones clasificatorias decide quién puede desafiar. Entre 1993 y 2006 hubo dos campeones a la vez, porque Kasparov y Short abandonaron la FIDE para jugar por su cuenta; el match entre Kramnik y Topalov en Elista unió de nuevo los títulos.

<a id="candidates"></a>

### Torneo de candidatos

*Torneo de Candidatos, candidatos*

El último paso antes del duelo por el título: quien lo gane desafía al campeón. El primero se disputó en Budapest en 1950. De 1965 a los años noventa fue una serie de matches eliminatorios, y desde 2013 es un torneo de ocho jugadores que se enfrentan entre sí dos veces, catorce rondas en total. Las plazas se ganan en la Copa del Mundo, en otros torneos del ciclo y por rating. Tras el torneo de Curazao de 1962, Fischer acusó a los jugadores soviéticos de pactar tablas entre ellos, y la FIDE pasó a los matches.

<a id="interzonal"></a>

### Torneo interzonal

*interzonal*

De 1948 a 1993, el torneo que clasificaba a los jugadores para el de Candidatos. Allí se reunían quienes mejor resultado obtenían en las zonas en que la FIDE divide el mundo.

<a id="fide"></a>

### FIDE

*Federación Internacional de Ajedrez*

La federación mundial, fundada en París el 20 de julio de 1924. Establece las leyes del juego, otorga los títulos, mantiene las listas de Elo y organiza el campeonato del mundo. Su lema es «Gens una sumus», somos un solo pueblo.

<a id="olympiad"></a>

### Olimpiada de ajedrez

*olimpíada de ajedrez*

El campeonato mundial por equipos nacionales, cada dos años. La primera olimpiada de ajedrez oficial se disputó en Londres en 1927.

<a id="womens-championship"></a>

### Campeonato mundial femenino

Se disputa desde 1927, cuando Vera Menchik lo ganó en Londres. Menchik conservó el título hasta su muerte en un bombardeo aéreo en 1944.

## Campeones

<a id="philidor"></a>

### François-André Danican Philidor

*Philidor*

*1726–1795 · antes del título oficial*

Compositor francés y el mejor jugador del siglo XVIII. «Los peones son el alma del ajedrez», escribió en su libro de 1749, el primero que explicó cómo manejarlos.

<a id="anderssen"></a>

### Adolf Anderssen

*Anderssen*

*1818–1879 · antes del título oficial*

Un profesor de matemáticas de Breslau que ganó el primer torneo internacional, Londres 1851. La Inmortal y la Siempreviva son de Anderssen.

<a id="morphy"></a>

### Paul Morphy

*Morphy*

*1837–1884 · antes del título oficial*

De Nueva Orleans. En 1858 Morphy cruzó el océano, venció a los mejores de Europa, Anderssen entre ellos, y abandonó el ajedrez en serio con unos 22 años. Nadie antes había comprendido tan bien el desarrollo y las líneas abiertas.

<a id="steinitz"></a>

### Wilhelm Steinitz

*Steinitz*

*1836–1900 · título 1886–1894*

El primer campeón oficial y el fundador del juego posicional: un ataque solo es correcto cuando la posición lo justifica, y las pequeñas ventajas se acumulan una a una. Nacido en Praga, Steinitz jugó para Austria y más tarde para Estados Unidos.

<a id="lasker"></a>

### Emanuel Lasker

*Lasker*

*1868–1941 · título 1894–1921*

Campeón durante 27 años, más que nadie. Matemático y filósofo, Lasker concebía el ajedrez como una lucha entre dos personas y era un maestro de la defensa difícil. Entre sus libros figuran *El sentido común en ajedrez* y *Manual de ajedrez*.

<a id="capablanca"></a>

### José Raúl Capablanca

*Capablanca*

*1888–1942 · título 1921–1927*

El gran jugador cubano aprendió a mover las piezas a los cuatro años. Juego sencillo, claro, y un final perfecto. Capablanca estuvo ocho años, de 1916 a 1924, sin perder una partida, y arrebató el título a Lasker sin sufrir una derrota.

<a id="alekhine"></a>

### Alexander Alekhine

*Alekhine, Alejin*

*1892–1946 · título 1927–1935 y 1937–1946*

Combinaciones profundas y una inmensa capacidad de trabajo. Alekhine derrotó a Capablanca en 1927 en un encuentro de 34 partidas, perdió el título frente a Euwe, lo recuperó y es el único campeón que murió conservándolo.

<a id="euwe"></a>

### Max Euwe

*Euwe*

*1901–1981 · título 1935–1937*

Un profesor neerlandés de matemáticas que sorprendió al mundo al derrotar a Alekhine en 1935. Euwe fue un gran escritor sobre ajedrez y presidente de la FIDE de 1970 a 1978.

<a id="botvinnik"></a>

### Mijaíl Botvinnik

*Botvinnik*

*1911–1995 · título 1948–1957, 1958–1960 y 1961–1963*

Un ingeniero eléctrico que convirtió la preparación en una ciencia y fundó la escuela soviética. Botvinnik perdió el título dos veces y lo recuperó otras dos en el match de revancha. Karpov, Kasparov y Kramnik se formaron en su escuela.

<a id="smyslov"></a>

### Vasili Smyslov

*Smyslov*

*1921–2010 · título 1957–1958*

Armonía ante todo, y unos finales maravillosos. Smyslov, que también cantaba ópera, disputó tres matches por el título contra Botvinnik y volvió a alcanzar la final del Torneo de Candidatos a los 62 años.

<a id="tal"></a>

### Mijaíl Tal

*Tal*

*1936–1992 · título 1960–1961*

«El mago de Riga». Los sacrificios de Tal no siempre podían demostrarse correctos, pero nadie podía refutarlos en el tablero. Campeón a los 23 años, el más joven hasta entonces.

<a id="petrosian"></a>

### Tigran Petrosian

*Petrosian*

*1929–1984 · título 1963–1969*

Nadie era más difícil de batir. Petrosian veía las ideas del rival antes que el propio rival, e hizo del sacrificio de calidad un arma corriente.

<a id="spassky"></a>

### Borís Spassky

*Spassky*

*1937–2025 · título 1969–1972*

Un jugador completo, igual de bueno en cualquier tipo de posición. Spassky perdió el título ante Fischer en Reikiavik en 1972, en el match más famoso de la historia, y aplaudió una de las partidas del vencedor.

<a id="fischer"></a>

### Bobby Fischer

*Fischer*

*1943–2008 · título 1972–1975*

Campeón de Estados Unidos a los catorce años. Camino del título, Fischer derrotó a Taimanov por 6–0 y a Larsen por 6–0, y después a Spassky. En 1975 Fischer no defendió el título porque la FIDE no aceptó todas sus condiciones.

<a id="karpov"></a>

### Anatoli Karpov

*Karpov*

*1951 · título 1975–1985; título de la FIDE 1993–1999*

Se hizo con el título cuando Fischer no jugó y luego demostró que lo merecía ganando más torneos que nadie. Un estilo tranquilo que deja al rival sin jugadas. Los cinco enfrentamientos entre Karpov y Kasparov constituyen el duelo más largo de la historia del título.

<a id="kasparov"></a>

### Garri Kasparov

*Kasparov*

*1963 · título 1985–2000*

Campeón a los 22 años y número uno del mundo durante casi veinte años. Ataque, energía y una preparación de aperturas muy profunda. En 1997, Kasparov perdió un match contra el ordenador Deep Blue.

<a id="kramnik"></a>

### Vladímir Kramnik

*Kramnik*

*1975 · título 2000–2007*

Venció a Kasparov en 2000 con el muro de la defensa berlinesa y en 2006 volvió a unificar los dos títulos al derrotar a Topalov.

<a id="khalifman"></a>

### Alexander Khalifman

*Khalifman*

*1966 · título de la FIDE 1999–2000*

Ganó el campeonato de la FIDE de Las Vegas, disputado por eliminación directa.

<a id="ponomariov"></a>

### Ruslán Ponomariov

*Ponomariov*

*1983 · título de la FIDE 2002–2004*

Se proclamó campeón del torneo eliminatorio de la FIDE a los dieciocho años, tras derrotar a Ivanchuk en la final.

<a id="kasimdzhanov"></a>

### Rustam Kasimdzhanov

*Kasimdzhanov*

*1979 · título de la FIDE 2004–2005*

Ganó el campeonato de la FIDE por eliminatorias de Trípoli y más tarde ayudó a Anand a preparar los matches por el título.

<a id="topalov"></a>

### Veselin Topalov

*Topalov*

*1975 · título de la FIDE 2005–2006*

Ganó el campeonato de la FIDE de San Luis sin perder ninguna partida. Topalov perdió el encuentro de 2006 frente a Kramnik y el de 2010 frente a Anand.

<a id="anand"></a>

### Viswanathan Anand

*Anand*

*1969 · título de la FIDE 2000–2002; título 2007–2013*

El primer campeón de Asia y el origen del gran auge del ajedrez en la India. Muy rápido, y el único que ganó el título en un torneo eliminatorio, en un torneo y en encuentros.

<a id="carlsen"></a>

### Magnus Carlsen

*Carlsen*

*1990 · título 2013–2023*

El jugador noruego alcanzó la puntuación más alta de la historia, 2882. Carlsen exprime posiciones que otros considerarían tablas. Tras cinco encuentros por el título, decidió no defenderlo en 2023.

<a id="ding"></a>

### Ding Liren

*1992 · título 2023–2024*

El primer jugador chino en ganar el título, por desempate frente a Nepomniachtchi en Astaná.

<a id="gukesh"></a>

### Gukesh Dommaraju

*Gukesh*

*2006 · título 2024–2026*

El campeón más joven de todos: Gukesh conquistó el título a los dieciocho años, en la última partida del duelo contra Ding en Singapur.

<a id="sindarov"></a>

### Javokhir Sindarov

*Sindarov*

*2005 · título desde 2026*

De Uzbekistán. Ganó la Copa del Mundo de 2025, luego el Torneo de Candidatos de 2026 con diez puntos de catorce y, a finales de ese año, arrebató el título a Gukesh en Ginebra.

## Títulos y torneos

### Campeonatos del mundo

| Año | Lugar | Campeón | Marcador | Rival |   |
|---|---|---|---|---|---|
| 1886 | Nueva York, St. Louis, New Orleans | Wilhelm Steinitz | 12½–7½ | Johannes Zukertort |   |
| 1889 | La Habana | Wilhelm Steinitz | 10½–6½ | Mikhail Chigorin |   |
| 1890–1891 | Nueva York | Wilhelm Steinitz | 10½–8½ | Isidor Gunsberg |   |
| 1892 | La Habana | Wilhelm Steinitz | 10–10 (2½–½) | Mikhail Chigorin |   |
| 1894 | Nueva York, Filadelfia, Montreal | Emanuel Lasker | 12–7 | Wilhelm Steinitz |   |
| 1896–1897 | Moscú | Emanuel Lasker | 12½–4½ | Wilhelm Steinitz |   |
| 1907 | 8 ciudades de Estados Unidos | Emanuel Lasker | 11½–3½ | Frank Marshall |   |
| 1908 | Düsseldorf, Múnich | Emanuel Lasker | 10½–5½ | Siegbert Tarrasch |   |
| 1910 | Viena, Berlín | Emanuel Lasker | 5–5 | Carl Schlechter |   |
| 1910 (2) | Berlín | Emanuel Lasker | 9½–1½ | Dawid Janowski |   |
| 1921 | La Habana | José Raúl Capablanca | 9–5 | Emanuel Lasker |   |
| 1927 | Buenos Aires | Alexander Alekhine | 18½–15½ | José Raúl Capablanca |   |
| 1929 | Alemania y Países Bajos | Alexander Alekhine | 15½–9½ | Efim Bogoljubow |   |
| 1934 | 12 ciudades de Alemania | Alexander Alekhine | 15½–10½ | Efim Bogoljubow |   |
| 1935 | 12 ciudades de Países Bajos | Max Euwe | 15½–14½ | Alexander Alekhine |   |
| 1937 | 9 ciudades de Países Bajos | Alexander Alekhine | 15½–9½ | Max Euwe |   |
| 1948 | La Haya, Moscú | Mikhail Botvinnik | 14–6 | Vasily Smyslov | torneo |
| 1951 | Moscú | Mikhail Botvinnik | 12–12 | David Bronstein |   |
| 1954 | Moscú | Mikhail Botvinnik | 12–12 | Vasily Smyslov |   |
| 1957 | Moscú | Vasily Smyslov | 12½–9½ | Mikhail Botvinnik |   |
| 1958 | Moscú | Mikhail Botvinnik | 12½–10½ | Vasily Smyslov |   |
| 1960 | Moscú | Mikhail Tal | 12½–8½ | Mikhail Botvinnik |   |
| 1961 | Moscú | Mikhail Botvinnik | 13–8 | Mikhail Tal |   |
| 1963 | Moscú | Tigran Petrosian | 12½–9½ | Mikhail Botvinnik |   |
| 1966 | Moscú | Tigran Petrosian | 12½–11½ | Boris Spassky |   |
| 1969 | Moscú | Boris Spassky | 12½–10½ | Tigran Petrosian |   |
| 1972 | Reikiavik | Bobby Fischer | 12½–8½ | Boris Spassky |   |
| 1975 |   | Anatoly Karpov | — | Bobby Fischer | Fischer no se presentó |
| 1978 | Baguio | Anatoly Karpov | 16½–15½ | Viktor Korchnoi |   |
| 1981 | Merano | Anatoly Karpov | 11–7 | Viktor Korchnoi |   |
| 1985 | Moscú | Garry Kasparov | 13–11 | Anatoly Karpov |   |
| 1986 | Londres, Leningrado | Garry Kasparov | 12½–11½ | Anatoly Karpov |   |
| 1987 | Sevilla | Garry Kasparov | 12–12 | Anatoly Karpov |   |
| 1990 | Nueva York, Lyon | Garry Kasparov | 12½–11½ | Anatoly Karpov |   |
| 1993 | Londres | Garry Kasparov | 12½–7½ | Nigel Short | fuera de la FIDE |
| 1995 | Nueva York | Garry Kasparov | 10½–7½ | Viswanathan Anand | fuera de la FIDE |
| 2000 | Londres | Vladimir Kramnik | 8½–6½ | Garry Kasparov | fuera de la FIDE |
| 2004 | Brissago | Vladimir Kramnik | 7–7 | Peter Leko | fuera de la FIDE |
| 1993 | Zwolle, Arnhem, Ámsterdam, Yakarta | Anatoly Karpov | 12½–8½ | Jan Timman | título de la FIDE |
| 1996 | Elista | Anatoly Karpov | 10½–7½ | Gata Kamsky | título de la FIDE |
| 1998 | Lausana | Anatoly Karpov | 3–3 (2–0) | Viswanathan Anand | eliminatorias, título de la FIDE |
| 1999 | Las Vegas | Alexander Khalifman | 18½–11½ | Vladimir Akopian | eliminatorias, título de la FIDE |
| 2000 | Nueva Delhi, Teherán | Viswanathan Anand | 14–6 | Alexei Shirov | eliminatorias, título de la FIDE |
| 2002 | Moscú | Ruslan Ponomariov | 19–9 | Vasyl Ivanchuk | eliminatorias, título de la FIDE |
| 2004 | Trípoli | Rustam Kasimdzhanov | 20–10 | Michael Adams | eliminatorias, título de la FIDE |
| 2005 | Potrero de los Funes | Veselin Topalov | 10–4 | Viswanathan Anand | torneo, título de la FIDE |
| 2006 | Elista | Vladimir Kramnik | 6–6 (2½–1½) | Veselin Topalov |   |
| 2007 | México | Viswanathan Anand | 9–5 | Vladimir Kramnik | torneo |
| 2008 | Bonn | Viswanathan Anand | 6½–4½ | Vladimir Kramnik |   |
| 2010 | Sofía | Viswanathan Anand | 6½–5½ | Veselin Topalov |   |
| 2012 | Moscú | Viswanathan Anand | 6–6 (2½–1½) | Boris Gelfand |   |
| 2013 | Chennai | Magnus Carlsen | 6½–3½ | Viswanathan Anand |   |
| 2014 | Sochi | Magnus Carlsen | 6½–4½ | Viswanathan Anand |   |
| 2016 | Nueva York | Magnus Carlsen | 6–6 (3–1) | Sergey Karjakin |   |
| 2018 | Londres | Magnus Carlsen | 6–6 (3–0) | Fabiano Caruana |   |
| 2021 | Dubái | Magnus Carlsen | 7½–3½ | Ian Nepomniachtchi |   |
| 2023 | Astaná | Ding Liren | 7–7 (2½–1½) | Ian Nepomniachtchi |   |
| 2024 | Singapur | Gukesh Dommaraju | 7½–6½ | Ding Liren |   |
| 2026 | Ginebra | Javokhir Sindarov | 7½–5½ | Gukesh Dommaraju |   |

Con 5–5, 12–12 o 7–7, el campeón conservó el título. Entre paréntesis, el desempate. En los torneos, el rival es el segundo clasificado y el marcador, el de ambos.

### Torneo de Candidatos, Budapest 1950

|   | Jugador | Puntos |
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

El ganador, primero de la lista, pasó a jugar por el título. Bronstein ganó el desempate contra Boleslavsky por 7½–6½.

### Torneo de Candidatos, Zúrich 1953

|   | Jugador | Puntos |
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

### Torneo de Candidatos, Ámsterdam 1956

|   | Jugador | Puntos |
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

### Torneo de Candidatos, Bled, Zagreb, Belgrado 1959

|   | Jugador | Puntos |
|---|---|---|
| 1 | Tal | 20 |
| 2 | Keres | 18½ |
| 3 | Petrosian | 15½ |
| 4 | Smyslov | 15 |
| 5 | Gligorić | 12½ |
| 6 | Fischer | 12½ |
| 7 | Ólafsson | 10 |
| 8 | Benko | 8 |

### Torneo de Candidatos, Curazao 1962

|   | Jugador | Puntos |
|---|---|---|
| 1 | Petrosian | 17½ |
| 2 | Keres | 17 |
| 3 | Geller | 17 |
| 4 | Fischer | 14 |
| 5 | Korchnoi | 13½ |
| 6 | Benko | 12 |
| 7 | Tal | 7 |
| 8 | Filip | 7 |

Tal dejó el torneo, enfermo, antes del último cuarto.

### Torneo de Candidatos, Londres 2013

|   | Jugador | Puntos |
|---|---|---|
| 1 | Carlsen | 8½ |
| 2 | Kramnik | 8½ |
| 3 | Svidler | 8 |
| 4 | Aronian | 8 |
| 5 | Gelfand | 6½ |
| 6 | Grischuk | 6½ |
| 7 | Ivanchuk | 6 |
| 8 | Radjabov | 4 |

Carlsen quedó primero por el número de victorias.

### Torneo de Candidatos, Khanty-Mansiysk 2014

|   | Jugador | Puntos |
|---|---|---|
| 1 | Anand | 8½ |
| 2 | Karjakin | 7½ |
| 3 | Kramnik | 7 |
| 4 | Mamedyarov | 7 |
| 5 | Andreikin | 7 |
| 6 | Aronian | 6½ |
| 7 | Svidler | 6½ |
| 8 | Topalov | 6 |

### Torneo de Candidatos, Moscú 2016

|   | Jugador | Puntos |
|---|---|---|
| 1 | Karjakin | 8½ |
| 2 | Caruana | 7½ |
| 3 | Anand | 7½ |
| 4 | Svidler | 7 |
| 5 | Aronian | 7 |
| 6 | Giri | 7 |
| 7 | Nakamura | 7 |
| 8 | Topalov | 4½ |

### Torneo de Candidatos, Berlín 2018

|   | Jugador | Puntos |
|---|---|---|
| 1 | Caruana | 9 |
| 2 | Mamedyarov | 8 |
| 3 | Karjakin | 8 |
| 4 | Ding | 7½ |
| 5 | Kramnik | 6½ |
| 6 | Grischuk | 6½ |
| 7 | So | 6 |
| 8 | Aronian | 4½ |

### Torneo de Candidatos, Ekaterimburgo 2020–2021

|   | Jugador | Puntos |
|---|---|---|
| 1 | Nepomniachtchi | 8½ |
| 2 | Vachier-Lagrave | 8 |
| 3 | Giri | 7½ |
| 4 | Caruana | 7½ |
| 5 | Ding | 7 |
| 6 | Grischuk | 7 |
| 7 | Alekseenko | 5½ |
| 8 | Wang Hao | 5 |

La pandemia lo interrumpió más de un año.

### Torneo de Candidatos, Madrid 2022

|   | Jugador | Puntos |
|---|---|---|
| 1 | Nepomniachtchi | 9½ |
| 2 | Ding | 8 |
| 3 | Radjabov | 7½ |
| 4 | Nakamura | 7½ |
| 5 | Caruana | 6½ |
| 6 | Firouzja | 6 |
| 7 | Duda | 5½ |
| 8 | Rapport | 5½ |

Carlsen renunció al título, y lo disputaron los dos primeros, Nepomniachtchi y Ding.

### Torneo de Candidatos, Toronto 2024

|   | Jugador | Puntos |
|---|---|---|
| 1 | Gukesh | 9 |
| 2 | Nakamura | 8½ |
| 3 | Nepomniachtchi | 8½ |
| 4 | Caruana | 8½ |
| 5 | Praggnanandhaa | 7 |
| 6 | Vidit | 6 |
| 7 | Firouzja | 5 |
| 8 | Abasov | 3½ |

### Torneo de Candidatos, Chipre 2026

|   | Jugador | Puntos |
|---|---|---|
| 1 | Sindarov | 10 |
| 2 | Giri | 8½ |
| 3 | Caruana | 7½ |
| 4 | Wei Yi | 7 |
| 5 | Nakamura | 6½ |
| 6 | Blübaum | 6 |
| 7 | Praggnanandhaa | 6 |
| 8 | Esipenko | 4½ |

### Candidatos por matches

| Año | Ganó | Final contra | Marcador |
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

El marcador es el de la final. Quien la ganaba se enfrentaba al campeón.

### Campeonatos del mundo femeninos

| Año | Lugar | Campeona | Segunda |
|---|---|---|---|
| 1927 | Londres | Vera Menchik | Katarina Beskow |
| 1930 | Hamburgo | Vera Menchik | Paula Wolf-Kalmar |
| 1931 | Praga | Vera Menchik | Paula Wolf-Kalmar |
| 1933 | Folkestone | Vera Menchik | Edith Charlotte Price |
| 1935 | Varsovia | Vera Menchik | Regina Gerlecka |
| 1937 | Semmering | Vera Menchik | Sonja Graf |
| 1937 | Estocolmo | Vera Menchik | Clarice Benini |
| 1939 | Buenos Aires | Vera Menchik | Sonja Graf |
| 1950 | Moscú | Lyudmila Rudenko | Olga Rubtsova |
| 1953 | Moscú | Elisaveta Bykova | Lyudmila Rudenko |
| 1956 | Moscú | Olga Rubtsova | Elisaveta Bykova |
| 1958 | Moscú | Elisaveta Bykova | Olga Rubtsova |
| 1959 | Moscú | Elisaveta Bykova | Kira Zvorykina |
| 1962 | Moscú | Nona Gaprindashvili | Elisaveta Bykova |
| 1965 | Riga | Nona Gaprindashvili | Alla Kushnir |
| 1969 | Tiflis, Moscú | Nona Gaprindashvili | Alla Kushnir |
| 1972 | Riga | Nona Gaprindashvili | Alla Kushnir |
| 1975 | Pitsunda, Tiflis | Nona Gaprindashvili | Nana Alexandria |
| 1978 | Tiflis | Maia Chiburdanidze | Nona Gaprindashvili |
| 1981 | Borjomi, Tiflis | Maia Chiburdanidze | Nana Alexandria |
| 1984 | Volgogrado | Maia Chiburdanidze | Irina Levitina |
| 1986 | Sofía | Maia Chiburdanidze | Elena Akhmilovskaya |
| 1988 | Telavi | Maia Chiburdanidze | Nana Ioseliani |
| 1991 | Manila | Xie Jun | Maia Chiburdanidze |
| 1993 | Mónaco | Xie Jun | Nana Ioseliani |
| 1996 | Jaén | Susan Polgar | Xie Jun |
| 1999 | Kazan, Shenyang | Xie Jun | Alisa Galliamova |
| 2000 | Nueva Delhi | Xie Jun | Qin Kanying |
| 2001 | Moscú | Zhu Chen | Alexandra Kosteniuk |
| 2004 | Elista | Antoaneta Stefanova | Ekaterina Kovalevskaya |
| 2006 | Ekaterimburgo | Xu Yuhua | Alisa Galliamova |
| 2008 | Nalchik | Alexandra Kosteniuk | Hou Yifan |
| 2010 | Hatay | Hou Yifan | Ruan Lufei |
| 2011 | Tirana | Hou Yifan | Koneru Humpy |
| 2012 | Khanty-Mansiysk | Anna Ushenina | Antoaneta Stefanova |
| 2013 | Taizhou | Hou Yifan | Anna Ushenina |
| 2015 | Sochi | Mariya Muzychuk | Natalia Pogonina |
| 2016 | Lviv | Hou Yifan | Mariya Muzychuk |
| 2017 | Teherán | Tan Zhongyi | Anna Muzychuk |
| 2018 | Shanghái, Chongqing | Ju Wenjun | Tan Zhongyi |
| 2018 | Khanty-Mansiysk | Ju Wenjun | Kateryna Lagno |
| 2020 | Shanghái, Vladivostok | Ju Wenjun | Aleksandra Goryachkina |
| 2023 | Shanghái, Chongqing | Ju Wenjun | Lei Tingjie |
| 2025 | Shanghái, Chongqing | Ju Wenjun | Tan Zhongyi |

## Índice

- [Abandono](#resign)
- [Adolf Anderssen](#anderssen)
- [Ahogado](#stalemate)
- [Ajedrez 960](#chess960)
- [Ajedrez a la ciega](#blindfold)
- [Ajedrez clásico, rápido y relámpago](#time-controls)
- [Ajedrez por correspondencia](#correspondence)
- [Al paso](#en-passant)
- [Alexander Alekhine](#alekhine)
- [Alexander Khalifman](#khalifman)
- [Alfil](#bishop)
- [Alfil malo](#bad-bishop)
- [Alfil malo para el peón de torre](#wrong-bishop)
- [Alfiles de distinto color](#opposite-bishops)
- [Anatoli Karpov](#karpov)
- [Apertura Bird](#bird)
- [Apertura catalana](#catalan)
- [Apertura de alfil](#bishops-opening)
- [Apertura de los cuatro caballos](#four-knights)
- [Apertura escocesa](#scotch)
- [Apertura española](#ruy-lopez)
- [Apertura inglesa](#english)
- [Apertura italiana](#italian)
- [Apertura Réti](#reti-opening)
- [Apertura vienesa](#vienna)
- [Aperturas de flanco](#flank)
- [Aplazamiento](#adjournment)
- [Apuros de tiempo](#zeitnot)
- [Ataque a la descubierta](#discovered)
- [Ataque de minorías](#minority)
- [Ataque doble](#fork)
- [Ataque Fegatello](#fried-liver)
- [Ataque Marshall](#marshall)
- [Ataque Trompowsky](#trompowsky)
- [Atracción](#decoy)
- [Batería](#battery)
- [Bloqueo](#blockade)
- [Bobby Fischer](#fischer)
- [Borís Spassky](#spassky)
- [Caballo](#knight)
- [Cadena de peones](#chain)
- [Calidad](#exchange)
- [Campeonato mundial de ajedrez](#world-championship)
- [Campeonato mundial femenino](#womens-championship)
- [Casilla débil](#weak-square)
- [Casillas críticas](#key-squares)
- [Celada de Blackburne](#blackburne-shilling)
- [Celada de Lasker](#lasker-trap)
- [Celada de Mortimer](#mortimer)
- [Celada de Rubinstein](#rubinstein-trap)
- [Celada del Arca de Noé](#noahs-ark)
- [Celada del elefante](#elephant-trap)
- [Celada siberiana](#siberian)
- [Centro](#centre)
- [Clavada](#pin)
- [Código ECO](#eco)
- [Columna](#file)
- [Combinación](#combination)
- [Contragambito Albin](#albin)
- [Contrajuego](#counterplay)
- [Coronación](#promotion)
- [Dama](#queen)
- [Defensa Alekhine](#alekhine-defence)
- [Defensa Benoni](#benoni)
- [Defensa berlinesa](#berlin)
- [Defensa Caro-Kann](#caro-kann)
- [Defensa de los dos caballos](#two-knights)
- [Defensa escandinava](#scandinavian)
- [Defensa eslava](#slav)
- [Defensa francesa](#french)
- [Defensa Grünfeld](#grunfeld)
- [Defensa holandesa](#dutch)
- [Defensa india de dama](#queens-indian)
- [Defensa india de rey](#kings-indian)
- [Defensa nimzoindia](#nimzo-indian)
- [Defensa Petrov](#petrov)
- [Defensa Philidor](#philidor-defence)
- [Defensa Pirc](#pirc)
- [Defensa semieslava](#semi-slav)
- [Defensa siciliana](#sicilian)
- [Defensa Tarrasch](#tarrasch-defence)
- [Desarrollo](#development)
- [Desempate](#tie-break)
- [Desesperado](#desperado)
- [Despeje](#clearance)
- [Desviación](#deflection)
- [Diagonal](#diagonal)
- [Ding Liren](#ding)
- [Doble sacrificio de alfiles de Lasker](#lasker-bauer)
- [Eliminación de la defensa](#removing)
- [Elo](#elo)
- [Emanuel Lasker](#lasker)
- [En prise](#en-prise)
- [Enfilada](#skewer)
- [Enroque](#castling)
- [Error grave](#blunder)
- [Espacio](#space)
- [Estudio](#study)
- [FEN](#fen)
- [Fianchetto](#fianchetto)
- [FIDE](#fide)
- [Fila](#rank)
- [Fingerfehler](#fingerfehler)
- [Flanco de rey](#kingside)
- [Fortaleza](#fortress)
- [François-André Danican Philidor](#philidor)
- [Gambito](#gambit)
- [Gambito Benko](#benko)
- [Gambito Budapest](#budapest)
- [Gambito danés](#danish)
- [Gambito de dama](#queens-gambit)
- [Gambito de dama aceptado](#qga)
- [Gambito de dama rehusado](#qgd)
- [Gambito de rey](#kings-gambit)
- [Gambito Evans](#evans)
- [Gambito Morra](#smith-morra)
- [Garri Kasparov](#kasparov)
- [Gran maestro](#titles)
- [Gukesh Dommaraju](#gukesh)
- [Hipermodernismo](#hypermodernism)
- [Incremento](#increment)
- [Iniciativa](#initiative)
- [Interferencia](#interference)
- [J'adoube](#adoube)
- [Jaque](#check)
- [Jaque doble](#double-check)
- [Jaque mate](#checkmate)
- [Jaque perpetuo](#perpetual)
- [Javokhir Sindarov](#sindarov)
- [José Raúl Capablanca](#capablanca)
- [Juegos abiertos](#open-games)
- [Juegos cerrados](#closed-games)
- [Juegos semiabiertos](#semi-open)
- [Jugada intermedia](#zwischenzug)
- [Kriegspiel](#kriegspiel)
- [La Inmortal](#immortal)
- [La Inmortal de Kasparov](#kasparov-topalov)
- [La Siempreviva](#evergreen)
- [Luft](#luft)
- [Magnus Carlsen](#carlsen)
- [Maniobra de Réti](#reti)
- [Mate ahogado](#smothered)
- [Mate árabe](#arabian)
- [Mate de Anastasia](#anastasia)
- [Mate de Boden](#boden)
- [Mate de Legal](#legal)
- [Mate del loco](#fools)
- [Mate del pasillo](#back-rank)
- [Mate pastor](#scholars)
- [Mates elementales](#basic-mates)
- [Max Euwe](#euwe)
- [Mayoría de peones](#majority)
- [Mijaíl Botvinnik](#botvinnik)
- [Mijaíl Tal](#tal)
- [Mirón](#kibitzer)
- [Molino](#windmill)
- [Motor de ajedrez](#engine)
- [Notación algebraica](#algebraic)
- [Notación algebraica larga](#long-algebraic)
- [Notación descriptiva](#descriptive)
- [Notación figurín](#figurine)
- [Notación numérica](#icc)
- [Olimpiada de ajedrez](#olympiad)
- [Oposición](#opposition)
- [Pareja de alfiles](#bishop-pair)
- [Partida de la ópera](#opera)
- [Partida del siglo](#century)
- [Patzer](#patzer)
- [Paul Morphy](#morphy)
- [Peón](#pawn)
- [Peón aislado](#isolated)
- [Peón pasado](#passed)
- [Peón retrasado](#backward)
- [Peones colgantes](#hanging-pawns)
- [Peones doblados](#doubled)
- [Peones pasados ligados](#connected)
- [PGN](#pgn)
- [Pieza tocada, pieza movida](#touch-move)
- [Posición abierta](#open-game)
- [Posición de Lucena](#lucena)
- [Posición de Philidor](#philidor-position)
- [Problema de ajedrez](#problem)
- [Profilaxis](#prophylaxis)
- [Puesto avanzado](#outpost)
- [Regalo griego](#greek-gift)
- [Regla de las cincuenta jugadas](#fifty)
- [Regla del cuadrado](#square-rule)
- [Reloj de ajedrez](#clock)
- [Réti–Tartakower](#reti-tartakower)
- [Rey](#king)
- [Ruslán Ponomariov](#ponomariov)
- [Rustam Kasimdzhanov](#kasimdzhanov)
- [Sacrificio](#sacrifice)
- [Signos de comentario](#signs)
- [Simplificación](#simplify)
- [Simultáneas](#simul)
- [Sistema Londres](#london)
- [Sistema suizo](#swiss)
- [Sitzfleisch](#sitzfleisch)
- [Sobrecarga](#overload)
- [Sobreprotección](#overprotection)
- [Subpromoción](#underpromotion)
- [Tablas](#draw)
- [Tablero](#board)
- [Teoría de aperturas](#theory)
- [Tiempo](#tempo)
- [Tigran Petrosian](#petrosian)
- [Todos contra todos](#round-robin)
- [Torneo de candidatos](#candidates)
- [Torneo interzonal](#interzonal)
- [Torre](#rook)
- [Torre detrás del peón pasado](#rook-behind)
- [Transposición](#transposition)
- [Triangulación](#triangulation)
- [Triple repetición](#threefold)
- [Valor de las piezas](#exchange-values)
- [Variante](#variation)
- [Variante del Dragón](#dragon)
- [Variante Najdorf](#najdorf)
- [Variante Scheveningen](#scheveningen)
- [Variante Sveshnikov](#sveshnikov)
- [Variante Winawer](#winawer)
- [Vasili Smyslov](#smyslov)
- [Veselin Topalov](#topalov)
- [Viswanathan Anand](#anand)
- [Vladímir Kramnik](#kramnik)
- [Wilhelm Steinitz](#steinitz)
- [Zugzwang](#zugzwang)

---

Resultados y fechas comprobados con Wikipedia (CC BY-SA 4.0). Textos de este diccionario: Calibre Chess Viewer, GPL-3.0.
