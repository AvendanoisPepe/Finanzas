import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Clock, Target, Trophy, Zap, Play, Pause, RotateCcw, Star, Crown, Medal } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { useRootAttribute } from '@/hooks/useRootAttribute'
import Localbase from 'localbase'

const MasterType = () => {
	const { theme } = useTheme()
	const activeSession = useRootAttribute('active-session')

	// Lista de palabras para el juego
	const palabrasJuego = [
		'retención',
		'cancelación',
		'facturación',
		'ajuste',
		'plan',
		'paquete',
		'servicio',
		'línea',
		'pospago',
		'prepago',
		'recarga',
		'roaming',
		'consumo',
		'cobertura',
		'señal',
		'internet',
		'datos',
		'minutos',
		'sms',
		'equipo',
		'imei',
		'bloqueo',
		'desbloqueo',
		'reconexión',
		'suspensión',
		'portabilidad',
		'contrato',
		'renovación',
		'upgrade',
		'downgrade',
		'promoción',
		'pago',
		'cartera',
		'reclamo',
		'queja',
		'pqr',
		'asesor',
		'cliente',
		'soporte',
		'incidencia',
		'avería',
		'tique',
		'gestión',
		'solución',
		'bono',
		'descuento',
		'compensación',
	]

	// Estados del juego
	const [juegoIniciado, setJuegoIniciado] = useState(false)
	const [juegoPausado, setJuegoPausado] = useState(false)
	const [palabrasCayendo, setPalabrasCayendo] = useState([])
	const [inputValue, setInputValue] = useState('')
	const [puntos, setPuntos] = useState(0)
	const [errores, setErrores] = useState(0) // Contador de errores
	const [nivel, setNivel] = useState(1)
	const [tiempoJuego, setTiempoJuego] = useState(0)
	const [velocidadCaida, setVelocidadCaida] = useState(1000) // milisegundos entre palabras
	const [palabrasEscritas, setPalabrasEscritas] = useState(0)
	const [palabrasCorrectas, setPalabrasCorrectas] = useState(0)
	const [juegoTerminado, setJuegoTerminado] = useState(false)
	const [procesandoPalabra, setProcesandoPalabra] = useState(false)
	const [ranking, setRanking] = useState([])
	const [mostrarRanking, setMostrarRanking] = useState(false)
	const [puntuacionGuardada, setPuntuacionGuardada] = useState(false)
	const [yaGuardadoEnRanking, setYaGuardadoEnRanking] = useState(false) // Flag para evitar múltiples guardados

	// Referencias
	const gameAreaRef = useRef(null)
	const inputRef = useRef(null)
	const intervalRef = useRef(null)
	const timerRef = useRef(null)
	const palabraIdCounter = useRef(0)
	const ultimaPalabraVerificada = useRef('')

	// Inicializar base de datos
	const db = new Localbase('mastertype')

	// Función para obtener el nombre del usuario
	const obtenerNombreUsuario = useCallback(() => {
		if (activeSession) {
			// Usar el mismo formato que AdminButton: primer nombre + segundo apellido
			const partes = activeSession.split(' ')
			if (partes.length >= 3) {
				return `${partes[0]} ${partes[2]}`
			}
			return partes[0] || 'Usuario'
		}
		return 'Anónimo'
	}, [activeSession])

	// Función para obtener palabra aleatoria
	const obtenerPalabraAleatoria = useCallback(() => {
		return palabrasJuego[Math.floor(Math.random() * palabrasJuego.length)]
	}, [])

	// Funciones del ranking
	const cargarRanking = useCallback(async () => {
		try {
			// Obtener todas las puntuaciones y ordenar manualmente
			const puntuaciones = await db.collection('puntuaciones').get()

			// Ordenar manualmente por puntos de mayor a menor
			const puntuacionesOrdenadas = puntuaciones
				.map(p => ({
					...p,
					puntos: Number(p.puntos), // Asegurar que sea número
					nivel: Number(p.nivel),
					wpm: Number(p.wpm),
					precision: Number(p.precision),
					tiempo: Number(p.tiempo),
				}))
				.sort((a, b) => b.puntos - a.puntos) // Orden descendente por puntos
				.slice(0, 10) // Limitar a top 10

			setRanking(puntuacionesOrdenadas)
		} catch (error) {
			console.error('Error cargando ranking:', error)
			setRanking([])
		}
	}, [])

	const guardarEnRanking = useCallback(
		async (puntos, nivel, wpm, precision, tiempo) => {
			try {
				const nuevaPuntuacion = {
					nombre: obtenerNombreUsuario(),
					puntos: Number(puntos), // Asegurar que sea número
					nivel: Number(nivel),
					wpm: Number(wpm),
					precision: Number(precision),
					tiempo: Number(tiempo),
					fecha: new Date().toISOString(),
				}

				await db.collection('puntuaciones').add(nuevaPuntuacion)
				await cargarRanking()

				// Mostrar notificación de puntuación guardada
				setPuntuacionGuardada(true)
				setTimeout(() => {
					setPuntuacionGuardada(false)
				}, 3000)
			} catch (error) {
				console.error('Error guardando puntuación:', error)
			}
		},
		[cargarRanking, obtenerNombreUsuario]
	)

	const obtenerPosicionEnRanking = useCallback(
		puntos => {
			const posicion = ranking.findIndex(p => puntos > p.puntos)
			return posicion === -1 ? ranking.length + 1 : posicion + 1
		},
		[ranking]
	)

	// Función para generar nueva palabra cayendo
	const generarNuevaPalabra = useCallback(() => {
		if (!juegoIniciado || juegoPausado || juegoTerminado) return

		const nuevaPalabra = {
			id: palabraIdCounter.current++,
			texto: obtenerPalabraAleatoria(),
			x: Math.random() * 80 + 10, // posición X aleatoria entre 10% y 90%
			y: -10, // empieza arriba de la pantalla
			velocidad: 0.2 + (nivel - 1) * 0.1, // velocidad aumenta más lentamente
		}

		setPalabrasCayendo(prev => [...prev, nuevaPalabra])
	}, [juegoIniciado, juegoPausado, juegoTerminado, nivel, obtenerPalabraAleatoria])

	// Función para mover palabras hacia abajo
	const moverPalabras = useCallback(() => {
		if (!juegoIniciado || juegoPausado || juegoTerminado) return

		setPalabrasCayendo(prev => {
			const palabrasActualizadas = prev.map(palabra => ({
				...palabra,
				y: palabra.y + palabra.velocidad,
			}))

			// Filtrar palabras que no han llegado al final
			const palabrasEnPantalla = palabrasActualizadas.filter(palabra => {
				if (palabra.y > 100) {
					// Palabra llegó al final, contar como error
					setErrores(erroresActuales => {
						const nuevosErrores = erroresActuales + 1
						if (nuevosErrores >= 6) {
							setJuegoTerminado(true)
							setJuegoIniciado(false)
						}
						return nuevosErrores
					})
					return false
				}
				return true
			})

			return palabrasEnPantalla
		})
	}, [juegoIniciado, juegoPausado, juegoTerminado])

	// Función para verificar palabra escrita
	const verificarPalabra = useCallback(
		palabraEscrita => {
			if (!palabraEscrita.trim()) return

			// Prevenir doble ejecución con la misma palabra
			if (ultimaPalabraVerificada.current === palabraEscrita) {
				return
			}

			ultimaPalabraVerificada.current = palabraEscrita

			const palabraEscritaLimpia = palabraEscrita.toLowerCase().trim()

			// Verificar directamente en el estado actual usando una referencia al estado
			setPalabrasCayendo(prev => {
				const palabraIndex = prev.findIndex(p => {
					const palabraPantallaLimpia = p.texto.toLowerCase().trim()
					return palabraPantallaLimpia === palabraEscritaLimpia
				})

				if (palabraIndex !== -1) {
					// PALABRA CORRECTA ENCONTRADA
					const palabra = prev[palabraIndex]
					// Calcular puntos ganados con un mínimo garantizado
					const puntosBase = 10 + (nivel - 1) * 5 // Puntos base por nivel
					const bonusPosicion = Math.max(0, 20 - palabra.y) // Bonus por posición (nunca negativo)
					const puntosGanados = Math.max(5, Math.floor(puntosBase + bonusPosicion)) // Mínimo 5 puntos

					// Actualizar estadísticas inmediatamente
					setPuntos(puntosActuales => puntosActuales + puntosGanados)
					setPalabrasCorrectas(count => count + 1)
					setPalabrasEscritas(count => count + 1)

					// Remover la palabra de la lista
					return prev.filter((_, index) => index !== palabraIndex)
				} else {
					// PALABRA INCORRECTA
					// Actualizar estadísticas de error inmediatamente
					setPalabrasEscritas(count => count + 1)
					setErrores(erroresActuales => {
						const nuevosErrores = erroresActuales + 1
						if (nuevosErrores >= 6) {
							setJuegoTerminado(true)
							setJuegoIniciado(false)
						}
						return nuevosErrores
					})

					// No modificar el array de palabras para palabras incorrectas
					return prev
				}
			})

			// Limpiar input
			setInputValue('')

			// Limpiar la última palabra verificada después de un breve tiempo
			setTimeout(() => {
				ultimaPalabraVerificada.current = ''
			}, 200)
		},
		[nivel]
	)

	// Manejar entrada de texto
	const manejarInputChange = e => {
		setInputValue(e.target.value)
	}

	// Manejar tecla Enter
	const manejarKeyPress = e => {
		if (e.key === 'Enter') {
			e.preventDefault()
			verificarPalabra(inputValue)
		}
	}

	// Iniciar juego
	const iniciarJuego = () => {
		setJuegoIniciado(true)
		setJuegoPausado(false)
		setJuegoTerminado(false)
		setPuntos(0)
		setErrores(0) // Resetear errores
		setNivel(1)
		setTiempoJuego(0)
		setPalabrasEscritas(0)
		setPalabrasCorrectas(0)
		setPalabrasCayendo([])
		setInputValue('')
		setVelocidadCaida(2000)
		setProcesandoPalabra(false) // Resetear flag de procesamiento
		setPuntuacionGuardada(false) // Resetear notificación de puntuación guardada
		setYaGuardadoEnRanking(false) // Resetear flag de guardado en ranking
		palabraIdCounter.current = 0
		ultimaPalabraVerificada.current = '' // Limpiar última palabra verificada

		// Enfocar el input
		setTimeout(() => {
			inputRef.current?.focus()
		}, 100)
	}

	// Pausar/reanudar juego
	const togglePausa = () => {
		setJuegoPausado(!juegoPausado)
		if (juegoPausado) {
			inputRef.current?.focus()
		}
	}

	// Reiniciar juego
	const reiniciarJuego = () => {
		setJuegoIniciado(false)
		setJuegoPausado(false)
		setJuegoTerminado(false)
		clearInterval(intervalRef.current)
		clearInterval(timerRef.current)
		iniciarJuego()
	}

	// Efectos
	useEffect(() => {
		if (juegoIniciado && !juegoPausado && !juegoTerminado) {
			// Generar palabras
			intervalRef.current = setInterval(generarNuevaPalabra, velocidadCaida)

			// Timer del juego
			timerRef.current = setInterval(() => {
				setTiempoJuego(prev => prev + 1)
			}, 1000)

			// Mover palabras
			const moveInterval = setInterval(moverPalabras, 50)

			return () => {
				clearInterval(intervalRef.current)
				clearInterval(timerRef.current)
				clearInterval(moveInterval)
			}
		} else {
			clearInterval(intervalRef.current)
			clearInterval(timerRef.current)
		}
	}, [juegoIniciado, juegoPausado, juegoTerminado, generarNuevaPalabra, moverPalabras, velocidadCaida])

	// Ajustar nivel y velocidad según puntos (más gradual)
	useEffect(() => {
		const nuevoNivel = Math.floor(puntos / 150) + 1 // Aumenta nivel cada 150 puntos
		if (nuevoNivel !== nivel) {
			setNivel(nuevoNivel)
			setVelocidadCaida(Math.max(1000, 2000 - (nuevoNivel - 1) * 100)) // Velocidad aumenta más lentamente
		}
	}, [puntos, nivel])

	// Cargar ranking al inicio
	useEffect(() => {
		cargarRanking()
	}, [cargarRanking])

	// Guardar automáticamente la puntuación cuando termina el juego
	useEffect(() => {
		if (juegoTerminado && puntos > 0 && !yaGuardadoEnRanking) {
			const posicion = obtenerPosicionEnRanking(puntos)
			if (posicion <= 5) {
				// Marcar como guardado antes de guardar para evitar duplicados
				setYaGuardadoEnRanking(true)
				// Guardar automáticamente sin mostrar modal
				guardarEnRanking(puntos, nivel, wpm, precision, tiempoJuego)
			}
		}
	}, [juegoTerminado, puntos, yaGuardadoEnRanking]) // Dependencias simplificadas

	// Calcular estadísticas
	const precision = palabrasEscritas > 0 ? Math.round((palabrasCorrectas / palabrasEscritas) * 100) : 100
	const wpm = tiempoJuego > 0 ? Math.round(palabrasCorrectas / (tiempoJuego / 60)) : 0

	// Formatear tiempo
	const formatearTiempo = segundos => {
		const mins = Math.floor(segundos / 60)
		const secs = segundos % 60
		return `${mins}:${secs.toString().padStart(2, '0')}`
	}

	return (
		<div className="flex flex-col h-full">
			{/* Header */}
			<div className="border-b border-border">
				<div className="px-6 py-4 mx-auto max-w-6xl">
					<div className="flex justify-between items-center">
						<div className="flex gap-4 items-center">
							<h1 className="text-2xl font-bold">
								<span className="text-blue-600 dark:text-blue-400">Master</span>
								<span className="text-red-500 dark:text-red-400">Type</span>
							</h1>
							<Badge variant="outline" className="text-sm">
								Nivel {nivel}
							</Badge>
							<Button variant="outline" size="sm" onClick={() => setMostrarRanking(!mostrarRanking)} className="gap-2">
								<Trophy className="w-4 h-4" />
								Ranking
							</Button>
						</div>

						{/* Estadísticas del header */}
						<div className="flex gap-6 items-center text-sm">
							<div className="flex gap-1 items-center">
								<Clock className="w-4 h-4" />
								<span>{formatearTiempo(tiempoJuego)}</span>
							</div>
							<div className="flex gap-1 items-center">
								<Target className="w-4 h-4" />
								<span>{puntos} pts</span>
							</div>
							<div className="flex gap-1 items-center">
								<Zap className="w-4 h-4" />
								<span>{wpm} WPM</span>
							</div>
							<div className="flex gap-1 items-center">
								<span className="text-xs">
									Errores:{' '}
									{errores == 0
										? errores
										: errores == 1
										? 1
										: errores == 2
										? 1
										: errores == 3
										? 2
										: errores == 4
										? 2
										: errores == 5
										? 3
										: errores == 6
										? 3
										: errores}
									/3
								</span>
								<div className="flex gap-1 ml-2">
									{[...Array(3)].map((_, i) => (
										<div
											key={i}
											className={`w-3 h-3 rounded-full ${
												i <
												(errores == 0
													? errores
													: errores == 1
													? 1
													: errores == 2
													? 1
													: errores == 3
													? 2
													: errores == 4
													? 2
													: errores == 5
													? 3
													: errores == 6
													? 3
													: errores)
													? 'bg-red-500'
													: 'bg-gray-300 dark:bg-gray-600'
											}`}
										/>
									))}
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Contenido principal */}
			<div className="flex flex-col flex-1">
				{!juegoIniciado && !juegoTerminado ? (
					/* Pantalla de inicio */
					<div className="flex flex-col flex-1 justify-center items-center space-y-8">
						<div className="space-y-2 text-center 2xl:space-y-4">
							<Trophy className="mx-auto w-20 h-20 text-yellow-500" />
							<h2 className="text-xl font-bold 2xl:text-4xl">¡Bienvenido a MasterType!</h2>
							<p className="max-w-md text-md 2xl:text-lg text-muted-foreground">
								Las palabras caerán desde arriba. Escríbelas rápidamente para ganar puntos. ¡No dejes que lleguen al
								suelo!
							</p>
						</div>

						<div className="space-y-2 text-center 2xl:space-y-4">
							<h3 className="text-lg font-semibold 2xl:text-lg">Instrucciones:</h3>
							<ul className="text-sm text-muted-foreground">
								<li>• Escribe las palabras que caen y presiona Enter</li>
								<li>• Ganas puntos por cada palabra correcta</li>
								<li>• El juego termina si cometes 3 errores</li>
								<li>• El nivel aumenta cada 150 puntos</li>
							</ul>
						</div>

						<Button onClick={iniciarJuego} size="lg" className="gap-2">
							<Play className="w-5 h-5" />
							Iniciar Juego
						</Button>
					</div>
				) : juegoTerminado ? (
					/* Pantalla de game over */
					<div className="flex overflow-y-scroll flex-col flex-1 justify-center items-center space-y-8">
						<div className="space-y-4 text-center">
							<Trophy className="mx-auto w-20 h-20 text-yellow-500" />
							<h2 className="text-4xl font-bold">¡Juego Terminado!</h2>
							<p className="text-lg text-muted-foreground">¡Excelente trabajo!</p>

							{/* Notificación de puntuación guardada */}
							{puntuacionGuardada && (
								<div className="p-3 mx-auto max-w-sm bg-green-100 rounded-lg border border-green-200 dark:bg-green-900/30 dark:border-green-700">
									<div className="flex gap-2 items-center text-green-700 dark:text-green-300">
										<Star className="w-5 h-5" />
										<span className="font-medium">¡Puntuación guardada en el ranking!</span>
									</div>
									<p className="mt-1 text-sm text-green-600 dark:text-green-400">Usuario: {obtenerNombreUsuario()}</p>
								</div>
							)}
						</div>

						{/* Estadísticas finales */}
						<Card className="w-full max-w-md">
							<CardHeader>
								<CardTitle className="text-center">Resultados Finales</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="grid grid-cols-2 gap-4 text-center">
									<div>
										<p className="text-2xl font-bold text-blue-600">{puntos}</p>
										<p className="text-sm text-muted-foreground">Puntos</p>
									</div>
									<div>
										<p className="text-2xl font-bold text-green-600">{nivel}</p>
										<p className="text-sm text-muted-foreground">Nivel</p>
									</div>
									<div>
										<p className="text-2xl font-bold text-purple-600">{wpm}</p>
										<p className="text-sm text-muted-foreground">WPM</p>
									</div>
									<div>
										<p className="text-2xl font-bold text-orange-600">{precision}%</p>
										<p className="text-sm text-muted-foreground">Precisión</p>
									</div>
								</div>

								<div className="text-center">
									<p className="text-sm text-muted-foreground">Tiempo: {formatearTiempo(tiempoJuego)}</p>
									<p className="text-sm text-muted-foreground">
										Palabras correctas: {palabrasCorrectas}/{palabrasEscritas}
									</p>
								</div>
							</CardContent>
						</Card>

						<div className="flex gap-4">
							<Button onClick={reiniciarJuego} className="gap-2">
								<RotateCcw className="w-4 h-4" />
								Jugar de Nuevo
							</Button>
						</div>
					</div>
				) : (
					/* Área de juego */
					<div className="flex flex-col flex-1">
						{/* Área donde caen las palabras */}
						<div
							ref={gameAreaRef}
							className="overflow-hidden relative flex-1 h-full min-h-[300px] 2xl:min-h-[500px] bg-gradient-to-b from-blue-50 to-blue-100 dark:from-gray-900 dark:to-gray-800">
							{/* Palabras cayendo */}
							{palabrasCayendo.map(palabra => (
								<div
									key={palabra.id}
									className="absolute px-3 py-2 font-mono text-lg font-bold bg-white rounded-lg border-2 border-blue-500 shadow-lg transition-all duration-75 dark:bg-gray-800"
									style={{
										left: `${palabra.x}%`,
										top: `${palabra.y}%`,
										transform: 'translateX(-50%)',
									}}>
									{palabra.texto}
								</div>
							))}

							{/* Indicador de pausa */}
							{juegoPausado && (
								<div className="flex absolute inset-0 justify-center items-center bg-black/50">
									<div className="p-8 text-center bg-white rounded-xl dark:bg-gray-800">
										<Pause className="mx-auto mb-4 w-12 h-12" />
										<h3 className="mb-2 text-2xl font-bold">Juego Pausado</h3>
										<p className="text-muted-foreground">Presiona continuar para seguir jugando</p>
									</div>
								</div>
							)}
						</div>

						{/* Controles de juego */}
						<div className="border-t border-border bg-card">
							<div className="px-6 py-4 mx-auto max-w-6xl">
								<div className="flex gap-4 items-center">
									<div className="flex gap-2">
										<Button onClick={togglePausa} variant="outline" size="sm" disabled={juegoTerminado}>
											{juegoPausado ? (
												<>
													<Play className="mr-2 w-4 h-4" />
													Continuar
												</>
											) : (
												<>
													<Pause className="mr-2 w-4 h-4" />
													Pausar
												</>
											)}
										</Button>
										<Button onClick={reiniciarJuego} variant="outline" size="sm">
											<RotateCcw className="mr-2 w-4 h-4" />
											Reiniciar
										</Button>
									</div>

									<div className="flex-1">
										<Input
											ref={inputRef}
											value={inputValue}
											onChange={manejarInputChange}
											onKeyDown={manejarKeyPress}
											placeholder="Escribe la palabra y presiona Enter..."
											disabled={juegoPausado || juegoTerminado}
											className="font-mono text-lg"
											autoComplete="off"
											autoCorrect="off"
											autoCapitalize="off"
											spellCheck="false"
										/>
									</div>

									<div className="text-sm text-muted-foreground">
										Progreso al siguiente nivel:
										<Progress value={puntos % 150} className="ml-2 w-24 h-2" />
									</div>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>

			{/* Modal de Ranking */}
			{mostrarRanking && (
				<div className="flex fixed inset-0 z-50 justify-center items-center p-4 bg-black/50">
					<Card className="w-full max-w-2xl max-h-[80vh] overflow-hidden">
						<CardHeader className="flex flex-row justify-between items-center">
							<div>
								<CardTitle className="flex gap-2 items-center">
									<Trophy className="w-6 h-6 text-yellow-500" />
									Ranking de Puntuaciones
								</CardTitle>
								<CardDescription>Top 5 mejores puntuaciones</CardDescription>
							</div>
							<Button variant="ghost" size="sm" onClick={() => setMostrarRanking(false)}>
								✕
							</Button>
						</CardHeader>
						<CardContent className="overflow-y-auto">
							{ranking.length === 0 ? (
								<div className="py-8 text-center text-muted-foreground">
									<Trophy className="mx-auto mb-4 w-12 h-12 opacity-50" />
									<p>Aún no hay puntuaciones registradas</p>
									<p className="text-sm">¡Sé el primero en aparecer en el ranking!</p>
								</div>
							) : (
								<div className="space-y-2">
									{ranking.map((puntuacion, index) => (
										<div
											key={index}
											className={`flex items-center gap-4 p-3 rounded-lg border ${
												index === 0
													? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-700'
													: index === 1
													? 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700'
													: index === 2
													? 'bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-700'
													: 'bg-card'
											}`}>
											<div className="flex justify-center items-center w-8 h-8">
												{index === 0 && <Crown className="w-5 h-5 text-yellow-500" />}
												{index === 1 && <Medal className="w-5 h-5 text-gray-500" />}
												{index === 2 && <Medal className="w-5 h-5 text-orange-500" />}
												{index > 2 && <span className="text-sm font-bold text-muted-foreground">#{index + 1}</span>}
											</div>

											<div className="flex-1 min-w-0">
												<div className="flex justify-between items-center">
													<h4 className="font-semibold truncate">{puntuacion.nombre}</h4>
													<Badge variant="outline" className="text-xs">
														{puntuacion.puntos} pts
													</Badge>
												</div>
												<div className="flex gap-4 text-xs text-muted-foreground">
													<span>Nivel {puntuacion.nivel}</span>
													<span>{puntuacion.wpm} WPM</span>
													<span>{puntuacion.precision}% precisión</span>
													<span>{formatearTiempo(puntuacion.tiempo)}</span>
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	)
}

export default MasterType
