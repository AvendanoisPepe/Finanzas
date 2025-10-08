import BaseBiblioteca from './BASES/BaseBiblioteca'
import { useState, useRef } from 'react'
import IconMusic from '../../icons/IconMusic'
import IconMusicPanel from '../../icons/IconMusicPanel'
import IconRadar from '../../icons/IconRadar'
import play from '../../assets/images/index/play.png'
import pause from '../../assets/images/index/pause.png'
import { Card } from '../ui/card'
import { Button } from '../ui/button'

const Llamadas = () => {
	const [currentAudio, setCurrentAudio] = useState(null) // Índice del audio que está sonando
	const [audioStates, setAudioStates] = useState(
		BaseBiblioteca.map(() => ({ currentTime: 0, duration: 0 })) // Guarda el progreso (currentTime) y duración (duration) de cada audio.
	)
	const audioRefs = useRef([]) // Arreglo de referencias para los audios
	const [isPlaying, setIsPlaying] = useState(BaseBiblioteca.map(() => false)) // Animación de ícono giratorio

	const playPause = index => {
		const selectedAudio = audioRefs.current[index] // Referencia al audio seleccionado

		if (currentAudio === index) {
			// Si el audio ya está activo
			if (selectedAudio.paused) {
				selectedAudio.play()
				setIsPlaying(prevState => prevState.map((playState, i) => (i === index ? true : playState))) // activar la animacion
			} else {
				selectedAudio.pause()
				setIsPlaying(prevState => prevState.map((playState, i) => (i === index ? false : playState))) // desactivar la animacuon
			}
		} else {
			// Si se cambia de audio
			// Pausar cualquier audio activo antes de cambiar
			if (currentAudio !== null) {
				audioRefs.current[currentAudio].pause()
				audioRefs.current[currentAudio].currentTime = 0 // Reiniciar progreso
				setIsPlaying(prevState => prevState.map(() => false))
			}

			setCurrentAudio(index) // Actualizar el audio activo
			selectedAudio.play()
			setIsPlaying(prevState => prevState.map((playState, i) => (i === index ? true : playState)))
		}
	}

	const actualTiempo = index => {
		const updatedTime = audioRefs.current[index].currentTime //Almacena el tiempo actual del audio en reproducción.
		setAudioStates(prevStates =>
			prevStates.map((state, i) => (i === index ? { ...state, currentTime: updatedTime } : state))
		) // Actualiza el estado global de los audios (audioStates) para reflejar este cambio solo en el audio correspondiente
	}

	const handleLoadedMetadata = index => {
		const duration = audioRefs.current[index].duration
		setAudioStates(prevStates => prevStates.map((state, i) => (i === index ? { ...state, duration: duration } : state)))
	}

	const formatoTiempo = time => {
		const minutes = Math.floor(time / 60)
		const seconds = Math.floor(time % 60)
			.toString()
			.padStart(2, '0')
		return `${minutes}:${seconds}` // Devuelve el tiempo en formato mm:ss para que se entienda mas facil
	}

	const progresoAudio = (e, index) => {
		const seekTime = (e.target.value / 100) * audioRefs.current[index].duration
		audioRefs.current[index].currentTime = seekTime
		setAudioStates(prevStates =>
			prevStates.map((state, i) => (i === index ? { ...state, currentTime: seekTime } : state))
		)
	}

	// Detener la animación cuando el audio termina
	const pausarAnimacion = index => {
		setIsPlaying(prevState => prevState.map((playState, i) => (i === index ? false : playState)))
	}

	return (
		<section className="flex relative flex-wrap justify-center items-center">
			<div class="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#ff8a9d,transparent)] dark:bg-[radial-gradient(circle_800px_at_100%_200px,#472c2c,transparent)]"></div>

			{/* Título con gradiente animado */}
			<h1 className="px-6 sm:px-8 py-4 text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold m-0 bg-gradient-to-r from-red-500 via-red-700 to-red-900 bg-clip-text text-transparent animate-shine drop-shadow-lg bg-[length:200%]">
				Biblioteca Amiga
			</h1>

			<section className="flex justify-around items-center rounded-md bg-no-repeat bg-center bg-cover w-full p-2.5">
				{/* Loader de fondo - visible solo en pantallas grandes */}
				<div className="hidden lg:flex  inset-0 justify-between items-center flex-wrap   min-h-[50vh] bottom-2.5">
					<div className="relative w-[250px] h-[250px] left-20">
						{[...Array(5)].map((_, boxIndex) => (
							<div
								key={boxIndex}
								className={`absolute rounded-full border-t border-gray-400 shadow-lg backdrop-blur-sm animate-ripple bg-gradient-to-b from-gray-600/80 to-gray-700/80
										${boxIndex === 0 ? 'inset-[40%] z-[99] border-gray-400' : ''}
										${boxIndex === 1 ? 'inset-[30%] z-[98] border-gray-400/80 [animation-delay:0.2s]' : ''}
										${boxIndex === 2 ? 'inset-[20%] z-[97] border-gray-400/60 [animation-delay:0.4s]' : ''}
										${boxIndex === 3 ? 'inset-[10%] z-[96] border-gray-400/40 [animation-delay:0.6s]' : ''}
										${boxIndex === 4 ? 'inset-[0%] z-[95] border-gray-400/20 [animation-delay:0.8s]' : ''}
									`}></div>
						))}
					</div>
				</div>

				{/* Contenedor principal de audios */}
				<div className="flex px-8 justify-center  items-center w-3/5  gap-4 sm:gap-7  h-auto sm:h-[60vh] lg:min-h-[50vh] mb-0 sm:mb-[10vh] overflow-y-auto">
					{BaseBiblioteca.map((audio, index) => (
						<Card
							key={audio.id}
							className="w-1/2 p-3.5 flex justify-between items-center 
								rounded-l-xl rounded-r-[50px] border-l-8 border-l-primary shadow-[0_0_0_6px_rgba(0,0,0,0.4)] 
								bg-background/95 backdrop-blur-sm border border-border/40 
								hover:shadow-[0_0_0_8px_rgba(0,0,0,0.5)] transition-all duration-300">
							{/* Icono izquierdo */}
							<div className="flex-shrink-0">
								<IconMusicPanel className="w-8 h-8 sm:w-10 sm:h-10 xl:w-15 xl:h-15 text-foreground" />
							</div>

							{/* Contenido central */}
							<div className="flex-1 mx-3 sm:mx-4 w-[70%]">
								<h3 className="mb-2 text-base font-medium text-center sm:text-lg xl:text-xl text-foreground">
									{audio.title}
								</h3>
								<audio
									ref={el => (audioRefs.current[index] = el)} // Guardar referencia en el arreglo
									src={audio.src}
									onTimeUpdate={() => actualTiempo(index)}
									onLoadedMetadata={() => handleLoadedMetadata(index)}
									onEnded={() => pausarAnimacion(index)} // Detener animación al terminar el audio
								></audio>

								{/* Controles de audio */}
								<div className="flex items-center gap-2 sm:gap-2.5">
									<Button
										variant="ghost"
										size="sm"
										className="p-0 h-auto bg-transparent border-none cursor-pointer hover:bg-transparent"
										onClick={() => playPause(index)}>
										<figure className="m-0">
											<img
												src={currentAudio === index && !audioRefs.current[index]?.paused ? pause : play}
												alt={currentAudio === index && !audioRefs.current[index]?.paused ? 'Pausar' : 'Reproducir'}
												className="w-6 h-6 sm:w-7 sm:h-7"
											/>
										</figure>
									</Button>

									{/* Barra de progreso */}
									<div className="flex items-center gap-1 sm:gap-1.5 flex-1">
										<span className="text-xs sm:text-sm text-muted-foreground min-w-[35px]">
											{formatoTiempo(audioStates[index].currentTime)}
										</span>
										<input
											type="range"
											min="0"
											max="100"
											value={
												audioStates[index].duration > 0
													? (audioStates[index].currentTime / audioStates[index].duration) * 100
													: 0
											}
											onChange={e => progresoAudio(e, index)}
											className="flex-1 h-1.5 bg-muted rounded-full outline-none cursor-pointer appearance-none
												[&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:h-3.5 
												[&::-webkit-slider-thumb]:bg-destructive [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:cursor-pointer
												hover:[&::-webkit-slider-thumb]:scale-110 transition-all duration-200"
										/>
										<span className="text-xs sm:text-sm text-muted-foreground min-w-[35px]">
											{formatoTiempo(audioStates[index].duration)}
										</span>
									</div>
								</div>
							</div>

							{/* Icono derecho giratorio */}
							<div
								className={`flex-shrink-0 transition-transform duration-200 ${isPlaying[index] ? 'animate-spin' : ''}`}>
								<IconMusic className="w-8 h-8 sm:w-10 sm:h-10 xl:w-15 xl:h-15 text-foreground" />
							</div>
						</Card>
					))}
				</div>

				<div className="hidden lg:flex  inset-0 justify-between items-center flex-wrap   min-h-[50vh] bottom-2.5">
					<div className="relative w-[250px] h-[250px] right-20">
						{[...Array(5)].map((_, boxIndex) => (
							<div
								key={boxIndex}
								className={`absolute rounded-full border-t border-gray-400 shadow-lg backdrop-blur-sm animate-ripple bg-gradient-to-b from-gray-600/80 to-gray-700/80
										${boxIndex === 0 ? 'inset-[40%] z-[99] border-gray-400' : ''}
										${boxIndex === 1 ? 'inset-[30%] z-[98] border-gray-400/80 [animation-delay:0.2s]' : ''}
										${boxIndex === 2 ? 'inset-[20%] z-[97] border-gray-400/60 [animation-delay:0.4s]' : ''}
										${boxIndex === 3 ? 'inset-[10%] z-[96] border-gray-400/40 [animation-delay:0.6s]' : ''}
										${boxIndex === 4 ? 'inset-[0%] z-[95] border-gray-400/20 [animation-delay:0.8s]' : ''}
									`}></div>
						))}
					</div>
				</div>
			</section>
		</section>
	)
}

export default Llamadas
