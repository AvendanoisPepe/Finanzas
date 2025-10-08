import React, { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Clock, Zap, Target, AlertTriangle, RotateCcw, Square, Trophy } from 'lucide-react'
import { useTheme } from '@/context/ThemeContext'
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer } from 'recharts'

const Mecanografia = () => {
	// Textos para diferentes niveles
	const textosPorNivel = {
		facil: [
			'Gracias por contactarnos, su módem será reiniciado para mejorar la señal.',
			'Su servicio de telefonía será restablecido en breve, gracias por su paciencia.',
			'Hemos detectado una falla en el módem y enviaremos un técnico a su domicilio.',
			'Agradecemos su reporte, estamos verificando la estabilidad de su internet.',
			'Por favor, reinicie su módem y confirme si la señal mejora.',
			'Gracias por su comprensión, estamos actualizando el sistema de telefonía.',
			'Hemos recibido su solicitud y estamos gestionando el cambio de módem.',
			'Su conexión a internet será optimizada en las próximas horas.',
			'Estamos aquí para ayudarle con cualquier problema de telefonía que presente.',
			'Por favor, mantenga encendido su módem mientras realizamos pruebas remotas.',
			'Su reporte ha sido registrado, pronto recibirá asistencia técnica.',
		],
		medio: [
			'Le recomendamos verificar los cables del módem para asegurar una buena conexión.',
			'Su servicio de telefonía móvil está siendo evaluado por nuestros especialistas.',
			'Gracias por elegirnos, estamos comprometidos con la calidad de su televisión.',
			'Estamos trabajando para que su servicio de televisión funcione sin interrupciones.',
			'Nos alegra poder asistirle, su servicio de telefonía será restablecido pronto.',
			'Estamos realizando ajustes en su módem para mejorar la calidad de su conexión a internet.',
			'Le informamos que su servicio de televisión está siendo evaluado por nuestros técnicos.',
			'Agradecemos su reporte sobre la telefonía, estamos trabajando en una solución.',
			'Su señal de internet ha sido reiniciada desde nuestra central, por favor verifique.',
			'Estamos procesando su solicitud de cambio de módem, recibirá confirmación pronto.',
		],
		dificil: [
			'Estimado usuario, hemos detectado una fluctuación en la señal de internet que podría estar afectando su experiencia de navegación, y estamos trabajando para estabilizarla lo antes posible.',
			'Le informamos que su módem ha sido actualizado de forma remota para mejorar la velocidad de conexión y reducir posibles interrupciones en el servicio.',
			'Agradecemos su paciencia mientras realizamos ajustes técnicos en la red de telefonía, con el fin de brindarle una comunicación más clara y estable.',
			'Nuestro equipo está revisando el origen de la interferencia en su señal de televisión, y en breve recibirá una notificación con los pasos para solucionarlo.',
			'Por favor, asegúrese de que todos los cables del módem estén correctamente conectados, ya que esto puede influir directamente en la calidad de su servicio de internet.',
			'Hemos recibido múltiples reportes sobre fallas en la televisión por cable en su zona, y estamos desplegando personal técnico para resolver el inconveniente.',
			'Para mejorar su experiencia, le recomendamos reiniciar el módem y verificar si la velocidad de internet se ha normalizado tras la actualización del sistema.',
			'Su solicitud ha sido registrada exitosamente, y uno de nuestros asesores especializados en telefonía se comunicará con usted en las próximas horas.',
			'Lamentamos los inconvenientes presentados con su servicio de televisión, y le aseguramos que estamos haciendo todo lo posible para restaurarlo en el menor tiempo posible.',
			'Gracias por confiar en nuestro soporte técnico; estamos realizando pruebas avanzadas en su módem para garantizar una conexión a internet más rápida y estable.',
		],
	}

	// Estados del componente
	const [nivel, setNivel] = useState('facil')
	const [textoActual, setTextoActual] = useState('')
	const [textoEscrito, setTextoEscrito] = useState('')
	const [iniciado, setIniciado] = useState(false)
	const [finalizado, setFinalizado] = useState(false)
	const [tiempoInicio, setTiempoInicio] = useState(null)
	const [tiempoTranscurrido, setTiempoTranscurrido] = useState(0)
	const [erroresOrtograficos, setErroresOrtograficos] = useState(0)
	const [wpm, setWpm] = useState(0)
	const [precision, setPrecision] = useState(100)
	const [datosGrafico, setDatosGrafico] = useState([])

	const textareaRef = useRef(null)
	const intervalRef = useRef(null)

	// Función para obtener texto aleatorio según el nivel
	const obtenerTextoAleatorio = nivelSeleccionado => {
		const textos = textosPorNivel[nivelSeleccionado]
		return textos[Math.floor(Math.random() * textos.length)]
	}

	// Inicializar texto cuando cambia el nivel
	useEffect(() => {
		setTextoActual(obtenerTextoAleatorio(nivel))
		reiniciarJuego()
	}, [nivel])

	// Manejar el timer
	useEffect(() => {
		if (iniciado && !finalizado) {
			intervalRef.current = setInterval(() => {
				setTiempoTranscurrido(Date.now() - tiempoInicio)
			}, 100)
		} else {
			clearInterval(intervalRef.current)
		}

		return () => clearInterval(intervalRef.current)
	}, [iniciado, finalizado, tiempoInicio])

	// Calcular estadísticas en tiempo real
	useEffect(() => {
		if (textoEscrito.length > 0 && tiempoTranscurrido > 0) {
			calcularEstadisticas()
		}
	}, [textoEscrito, tiempoTranscurrido])

	const calcularEstadisticas = () => {
		const palabrasEscritas = textoEscrito.trim().split(' ').length
		const minutos = tiempoTranscurrido / 60000
		const wpmCalculado = minutos > 0 ? Math.round(palabrasEscritas / minutos) : 0

		// Calcular errores ortográficos
		let errores = 0
		const textoOriginalArray = textoActual.split('')
		const textoEscritoArray = textoEscrito.split('')

		for (let i = 0; i < textoEscritoArray.length; i++) {
			if (textoOriginalArray[i] !== textoEscritoArray[i]) {
				errores++
			}
		}

		// Calcular precisión
		const caracteresTotales = textoEscrito.length
		const precisionCalculada =
			caracteresTotales > 0 ? Math.round(((caracteresTotales - errores) / caracteresTotales) * 100) : 100

		setWpm(wpmCalculado)
		setErroresOrtograficos(errores)
		setPrecision(precisionCalculada)

		// Guardar datos para el gráfico (cada 2 segundos para no sobrecargar)
		if (iniciado && tiempoTranscurrido > 0 && tiempoTranscurrido % 2000 < 200) {
			const segundos = Math.floor(tiempoTranscurrido / 1000)
			setDatosGrafico(prev => {
				// Evitar duplicados
				const existe = prev.find(item => item.tiempo === segundos)
				if (!existe) {
					return [
						...prev,
						{
							tiempo: segundos,
							wpm: wpmCalculado,
							precision: precisionCalculada,
							errores: errores,
						},
					]
				}
				return prev
			})
		}
	}

	const manejarCambioTexto = e => {
		const texto = e.target.value

		// Iniciar el juego si es el primer carácter
		if (!iniciado && texto.length === 1) {
			setIniciado(true)
			setTiempoInicio(Date.now())
		}

		// No permitir escribir más allá del texto original
		if (texto.length <= textoActual.length) {
			setTextoEscrito(texto)
		}

		// Finalizar si se completó el texto
		if (texto === textoActual) {
			finalizarJuego()
		}
	}

	// Manejar teclas especiales (Enter para finalizar)
	const manejarTeclaPresionada = e => {
		// Enter finaliza el juego si está iniciado y no finalizado
		if (e.key === 'Enter' && iniciado && !finalizado) {
			e.preventDefault()
			finalizarJuego()
		}
		// Escape reinicia el juego
		else if (e.key === 'Escape') {
			e.preventDefault()
			reiniciarJuego()
		}
	}

	const finalizarJuego = () => {
		setFinalizado(true)
		setIniciado(false)
		calcularEstadisticas()
	}

	const reiniciarJuego = () => {
		setTextoEscrito('')
		setIniciado(false)
		setFinalizado(false)
		setTiempoInicio(null)
		setTiempoTranscurrido(0)
		setErroresOrtograficos(0)
		setWpm(0)
		setPrecision(100)
		setDatosGrafico([])
		setTextoActual(obtenerTextoAleatorio(nivel))
		if (textareaRef.current) {
			textareaRef.current.focus()
		}
	}

	const formatearTiempo = tiempo => {
		const segundos = Math.floor(tiempo / 1000)
		return `${segundos} segundos`
	}

	// Configuración del gráfico para shadcn
	const chartConfig = {
		wpm: {
			label: 'WPM',
			color: 'hsl(var(--chart-1))',
		},
		precision: {
			label: 'Precisión (%)',
			color: 'hsl(var(--chart-2))',
		},
	}

	// Componente de gráfico compacto
	const GraficoEstadisticasCompacto = ({ datos }) => {
		if (!datos || datos.length < 2) return null

		return (
			<Card className="w-full">
				<CardHeader className="pb-2">
					<CardTitle className="text-lg text-center">Evolución durante la prueba</CardTitle>
					<CardDescription className="text-sm text-center">Progreso de velocidad (WPM) y precisión</CardDescription>
				</CardHeader>
				<CardContent className="pt-2">
					<ChartContainer config={chartConfig} className="h-[250px] w-full">
						<ResponsiveContainer width="100%" height="100%">
							<LineChart
								data={datos}
								margin={{
									top: 10,
									right: 20,
									left: 10,
									bottom: 10,
								}}>
								<XAxis
									dataKey="tiempo"
									tickFormatter={value => `${value}s`}
									stroke="hsl(var(--muted-foreground))"
									fontSize={10}
								/>
								<YAxis yAxisId="wpm" orientation="left" stroke="hsl(var(--chart-1))" fontSize={10} />
								<YAxis
									yAxisId="precision"
									orientation="right"
									domain={[0, 100]}
									stroke="hsl(var(--chart-2))"
									fontSize={10}
									tickFormatter={value => `${value}%`}
								/>
								<ChartTooltip
									content={
										<ChartTooltipContent
											formatter={(value, name) => [
												name === 'wpm' ? `${value} WPM` : `${value}%`,
												name === 'wpm' ? 'Velocidad' : 'Precisión',
											]}
											labelFormatter={value => `Tiempo: ${value}s`}
										/>
									}
								/>
								<Line
									yAxisId="wpm"
									type="monotone"
									dataKey="wpm"
									stroke="hsl(var(--chart-1))"
									strokeWidth={2}
									dot={{ fill: 'hsl(var(--chart-1))', strokeWidth: 1, r: 2 }}
									activeDot={{ r: 4, stroke: 'hsl(var(--chart-1))', strokeWidth: 2 }}
								/>
								<Line
									yAxisId="precision"
									type="monotone"
									dataKey="precision"
									stroke="hsl(var(--chart-2))"
									strokeWidth={2}
									dot={{ fill: 'hsl(var(--chart-2))', strokeWidth: 1, r: 2 }}
									activeDot={{ r: 4, stroke: 'hsl(var(--chart-2))', strokeWidth: 2 }}
								/>
							</LineChart>
						</ResponsiveContainer>
					</ChartContainer>
				</CardContent>
			</Card>
		)
	}

	const renderizarTextoConColores = () => {
		if (!textoActual) return null

		const palabras = textoActual.split(' ')
		let charIndex = 0
		let palabraActualIndex = -1
		let charEnPalabraActual = 0

		// Determinar la palabra actual
		let tempIndex = 0
		for (let i = 0; i < palabras.length; i++) {
			if (tempIndex <= textoEscrito.length && tempIndex + palabras[i].length + (i > 0 ? 1 : 0) > textoEscrito.length) {
				palabraActualIndex = i
				charEnPalabraActual = textoEscrito.length - tempIndex
				break
			}
			tempIndex += palabras[i].length + (i < palabras.length - 1 ? 1 : 0)
		}

		return palabras.map((palabra, palabraIndex) => {
			const esPalabraActual = palabraIndex === palabraActualIndex
			const palabraCompleta = charIndex < textoEscrito.length && charIndex + palabra.length <= textoEscrito.length

			const caracteresPalabra = palabra.split('').map((char, charIndexEnPalabra) => {
				const posicionGlobal = charIndex + charIndexEnPalabra
				let className = 'transition-all duration-100'

				if (posicionGlobal < textoEscrito.length) {
					if (textoEscrito[posicionGlobal] === char) {
						className += ' text-green-600 dark:text-green-400'
					} else {
						className += ' text-red-500 dark:text-red-400 bg-red-100 dark:bg-red-900/30 rounded'
					}
				} else if (posicionGlobal === textoEscrito.length) {
					className += ' bg-blue-500 text-white animate-pulse rounded'
				} else {
					className += esPalabraActual ? ' text-gray-600 dark:text-gray-400' : ' text-gray-400 dark:text-gray-600'
				}

				return (
					<span key={charIndexEnPalabra} className={className}>
						{char}
					</span>
				)
			})

			charIndex += palabra.length

			const resultado = (
				<span
					key={palabraIndex}
					className={`px-1 transition-colors duration-200 ${
						esPalabraActual ? 'bg-gray-100 rounded dark:bg-gray-800' : ''}`}>
					{caracteresPalabra}
				</span>
			)

			// Agregar espacio después de cada palabra excepto la última
			if (palabraIndex < palabras.length - 1) {
				const espacioIndex = charIndex
				charIndex += 1

				const espacioClassName =
					espacioIndex < textoEscrito.length
						? textoEscrito[espacioIndex] === ' '
							? 'text-green-600'
							: 'bg-red-100 dark:bg-red-900/30 text-red-500'
						: espacioIndex === textoEscrito.length
						? 'bg-blue-500 animate-pulse'
						: 'text-gray-400'

				return (
					<React.Fragment key={`palabra-${palabraIndex}`}>
						{resultado}
						<span className={`transition-all duration-100 ${espacioClassName}`}> </span>
					</React.Fragment>
				)
			}

			return resultado
		})
	}

	return (
		<div className="flex flex-col justify-start min-h-[600px] transition-all duration-300 bg-background">
			{/* Header compacto */}
			<div className="border-b border-border">
				<div className="px-4 py-2 mx-auto max-w-6xl">
					<div className="flex justify-between items-center">
						<div className="flex gap-3 items-center">
							<h1 className="text-xl font-bold">
								<span className="text-green-600 dark:text-green-400">WhatsApp</span>
								<span className="text-red-500 dark:text-red-400">Swat</span>
							</h1>
							<Badge variant="outline" className="px-2 py-1 text-xs">
								{nivel === 'facil' ? 'Fácil' : nivel === 'medio' ? 'Medio' : 'Difícil'}
							</Badge>
						</div>

						<div className="flex gap-3 items-center">
							Seleccionar nivel
							<Select value={nivel} onValueChange={setNivel} disabled={iniciado}>
								<SelectTrigger className="w-28 h-8 ring-2 ring-primary/20">
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="facil">Fácil</SelectItem>
									<SelectItem value="medio">Medio</SelectItem>
									<SelectItem value="dificil">Difícil</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</div>
			</div>

			{/* Contenido principal */}
			<div className="flex flex-col flex-1 justify-center py-4">
				<div className="px-4 mx-auto space-y-4 max-w-6xl">
					{/* Área principal de escritura - Compacta */}
					<div
						className="relative p-6 rounded-lg border-2 border-dashed transition-colors cursor-text outline-none bg-card border-muted-foreground/20 hover:border-muted-foreground/40"
						onClick={() => textareaRef.current?.focus()}
						tabIndex={0}>
						{/* Input invisible para capturar teclas */}
						<input
							ref={textareaRef}
							value={textoEscrito}
							onChange={manejarCambioTexto}
							onKeyDown={manejarTeclaPresionada}
							disabled={finalizado}
							className="absolute inset-0 w-full h-full opacity-0 cursor-text"
							autoComplete="off"
							autoCorrect="off"
							autoCapitalize="off"
							spellCheck="false"
							style={{ caretColor: 'transparent' }}
						/>

						{/* Texto con colores */}
						<div className="font-mono text-2xl leading-relaxed select-none min-h-32 text-muted-foreground">
							{renderizarTextoConColores()}
						</div>

						{/* Indicador de focus */}
						{!iniciado && !finalizado && (
							<div className="flex absolute bottom-4 left-4 gap-2 items-center text-sm text-muted-foreground">
								<div className="w-2 h-2 rounded-full animate-pulse bg-primary"></div>
								Haz clic aquí y comienza a escribir
							</div>
						)}

						{/* Indicador de controles durante el juego */}
						{iniciado && !finalizado && (
							<div className="flex absolute right-4 bottom-4 gap-4 items-center text-xs text-muted-foreground">
								<span className="flex gap-1 items-center">
									<kbd className="px-1.5 py-0.5 text-xs font-mono bg-muted rounded border">Enter</kbd>
									Finalizar
								</span>
								<span className="flex gap-1 items-center">
									<kbd className="px-1.5 py-0.5 text-xs font-mono bg-muted rounded border">Esc</kbd>
									Reiniciar
								</span>
							</div>
						)}
					</div>

					{/* Estadísticas compactas */}
					<div className="flex justify-center">
						<div className="grid grid-cols-4 gap-6 text-center">
							<div className="space-y-1">
								<div className="flex gap-1 justify-center items-center text-xs text-muted-foreground">
									<Clock className="w-3 h-3" />
									<span>Tiempo</span>
								</div>
								<p className="font-mono text-lg font-bold">{formatearTiempo(tiempoTranscurrido)}</p>
							</div>

							<div className="space-y-1">
								<div className="flex gap-1 justify-center items-center text-xs text-muted-foreground">
									<Zap className="w-3 h-3" />
									<span>WPM</span>
								</div>
								<p className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400">{wpm}</p>
							</div>

							<div className="space-y-1">
								<div className="flex gap-1 justify-center items-center text-xs text-muted-foreground">
									<Target className="w-3 h-3" />
									<span>Precisión</span>
								</div>
								<p className="font-mono text-lg font-bold text-green-600 dark:text-green-400">{precision}%</p>
							</div>

							<div className="space-y-1">
								<div className="flex gap-1 justify-center items-center text-xs text-muted-foreground">
									<AlertTriangle className="w-3 h-3" />
									<span>Errores</span>
								</div>
								<p className="font-mono text-lg font-bold text-red-600 dark:text-red-400">{erroresOrtograficos}</p>
							</div>
						</div>
					</div>

					{/* Botones de control compactos */}
					<div className="flex gap-3 justify-center">
						<Button
							variant="outline"
							size="sm"
							onClick={finalizarJuego}
							disabled={!iniciado || finalizado}
							className="gap-1 h-8">
							<Square className="w-3 h-3" />
							Finalizar
						</Button>

						<Button size="sm" onClick={reiniciarJuego} className="gap-1 h-8">
							<RotateCcw className="w-3 h-3" />
							Reiniciar
						</Button>
					</div>

					{/* Resultado final compacto */}
					{finalizado && (
						<div className="space-y-4 text-center duration-500 animate-in fade-in-50">
							<div className="flex justify-center">
								<Trophy className="w-12 h-12 text-green-600 animate-bounce" />
							</div>
							<div>
								<h3 className="mb-1 text-xl font-bold text-green-700 dark:text-green-400">¡Ejercicio completado!</h3>
								<p className="text-sm text-muted-foreground">Excelente trabajo, aquí están tus resultados:</p>
							</div>

							{/* Gráfico de estadísticas compacto */}
							{datosGrafico.length > 1 && <GraficoEstadisticasCompacto datos={datosGrafico} />}

							{/* Estadísticas finales compactas */}
							<div className="grid grid-cols-4 gap-4 p-4 rounded-lg border bg-card">
								<div className="space-y-1 text-center">
									<Clock className="mx-auto w-5 h-5 text-orange-600" />
									<p className="text-xs font-medium text-muted-foreground">Tiempo total</p>
									<p className="font-mono text-lg font-bold">{formatearTiempo(tiempoTranscurrido)}</p>
								</div>
								<div className="space-y-1 text-center">
									<Zap className="mx-auto w-5 h-5 text-blue-600" />
									<p className="text-xs font-medium text-muted-foreground">Velocidad</p>
									<p className="font-mono text-lg font-bold text-blue-600">{wpm} WPM</p>
								</div>
								<div className="space-y-1 text-center">
									<Target className="mx-auto w-5 h-5 text-green-600" />
									<p className="text-xs font-medium text-muted-foreground">Precisión</p>
									<p className="font-mono text-lg font-bold text-green-600">{precision}%</p>
								</div>
								<div className="space-y-1 text-center">
									<AlertTriangle className="mx-auto w-5 h-5 text-red-600" />
									<p className="text-xs font-medium text-muted-foreground">Errores</p>
									<p className="font-mono text-lg font-bold text-red-600">{erroresOrtograficos}</p>
								</div>
							</div>
						</div>
					)}
				</div>
			</div>
		</div>
	)
}

export default Mecanografia
