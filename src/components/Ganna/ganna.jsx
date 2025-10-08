import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardContent, CardFooter } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { CheckCircle, RotateCcw, BookOpen, Lock, Unlock } from 'lucide-react'
import { cn } from '../../lib/utils'

const Gana = () => {
	const [readCards, setReadCards] = useState([true, false, false, false])
	const [completedCards, setCompletedCards] = useState([false, false, false, false])
	const [isAnimating, setIsAnimating] = useState(false)

	const cards = [
		{
			title: 'G',
			content:
				'Amabilidad en la atención/ Acompaño al cliente evitando abandono, atiendo mi llamada a tiempo y gestiono correctamente los tiempos de espera',
			meaning: 'Genera empatía a través de un saludo amable y cercano cumpliendo con los tiempos establecidos',
			weight: '25%',
		},
		{
			title: 'A',
			content:
				'Escucha activa/Indaga motivo de cancelación e identifica si es asociado a traslados/ Validar que tenga los datos Móviles encendidos/ Valida consumos hasta la fecha (PCRF, APP MI CLARO)/ Realiza las pruebas adecuadas de alcanzabilidad',
			meaning: 'Indago y escucho para atender sus necesidades',
			weight: '20%',
		},
		{
			title: 'N',
			content:
				'Informa beneficios y atributos del servicio/ Realiza proceso de contramarea para la solicitud de cancelación/ Realiza devolución de la llamada/ Uso Diagnosticador: fallas masivas y configuraciones de cablemodem/ Verifica inconformidad campañas y tarifas antes de transferir',
			meaning: 'Necesidad identificada, presento la mejor oferta y aclaro inquietudes (resaltar beneficios)',
			weight: '35%',
		},
		{
			title: 'A',
			content:
				'Registra marcación y/o codificación correcta/ Invita al usuario a participar de la encuesta/ Realiza confirmación y/o actualización de datos/ Registra notas y/o comentarios completos y adecuados en el log, en F7 y AC',
			meaning: 'Aseguro que el cliente esté de acuerdo con la información',
			weight: '20%',
		},
	]

	const letters = ['G', 'A', 'N', 'A']

	const handleReadCard = index => {
		if (isAnimating) return

		setIsAnimating(true)
		setCompletedCards(prev => {
			const newCompleted = [...prev]
			newCompleted[index] = true
			return newCompleted
		})

		// Agregar delay para la animación antes de activar la siguiente tarjeta
		setTimeout(() => {
			setReadCards(prev => {
				const newReadCards = [...prev]
				if (index < cards.length - 1) {
					newReadCards[index + 1] = true
				}
				return newReadCards
			})
			setIsAnimating(false)
		}, 500)
	}

	const handleReset = () => {
		setReadCards([true, false, false, false])
		setCompletedCards([false, false, false, false])
		setIsAnimating(false)
	}

	const getProgressPercentage = () => {
		const completed = completedCards.filter(Boolean).length
		return (completed / cards.length) * 100
	}

	const getNextAvailableIndex = () => {
		return readCards.findIndex((isRead, index) => isRead && !completedCards[index])
	}

	return (
		<div
			className="flex overflow-y-auto relative flex-col justify-start items-center w-full h-full duration-700 animate-in fade-in-0 slide-in-from-bottom-4"
			role="main"
			aria-label="Modelo GANA - Sistema de entrenamiento progresivo">
			<div class="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#ff8a9d,transparent)] dark:bg-[radial-gradient(circle_800px_at_100%_200px,#472c2c,transparent)]"></div>
			{/* Header con progreso */}
			<div className="space-y-4 text-center">
				{/* Título principal */}
				<div className="px-4 py-1 m-auto mb-4 bg-white rounded-b-3xl border-b-2 border-primary w-fit">
					<h1 className="text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
						Modelo
					</h1>
				</div>

				{/* Indicador de progreso con letras */}
				<div
					className="flex gap-3 justify-center items-center md:gap-6"
					role="progressbar"
					aria-valuenow={Math.round(getProgressPercentage())}
					aria-valuemin="0"
					aria-valuemax="100"
					aria-label={`Progreso del modelo GANA: ${Math.round(getProgressPercentage())}%`}>
					{letters.map((letter, index) => (
						<div
							key={index}
							className={`
                                relative flex items-center justify-center
                                w-12 h-12 md:w-16 md:h-16 rounded-full font-bold text-xl md:text-2xl
                                transition-all duration-500 transform
                                ${
																	completedCards[index]
																		? 'bg-gradient-to-br shadow-lg animate-pulse scale-110 from-primary to-primary-dark text-primary-foreground'
																		: readCards[index]
																		? 'bg-gradient-to-br shadow-md scale-105 from-secondary-light to-secondary text-secondary-foreground'
																		: 'scale-100 bg-muted text-muted-foreground'
																}
                            `}
							aria-label={`Letra ${letter}: ${
								completedCards[index] ? 'completada' : readCards[index] ? 'disponible' : 'bloqueada'
							}`}>
							{letter}
							{completedCards[index] && (
								<CheckCircle className="absolute -top-1 -right-1 w-5 h-5 bg-white rounded-full duration-300 text-secondary animate-in zoom-in-50" />
							)}
							{!readCards[index] && (
								<Lock className="absolute -bottom-1 -right-1 w-4 h-4 text-muted-foreground bg-background rounded-full p-0.5" />
							)}
						</div>
					))}
				</div>

				{/* Barra de progreso */}
				<div className="mx-auto w-full max-w-md">
					<div className="overflow-hidden w-full h-2 rounded-full bg-muted">
						<div
							className="h-full bg-gradient-to-r transition-all duration-700 ease-out from-primary to-secondary"
							style={{ width: `${getProgressPercentage()}%` }}
						/>
					</div>
					<p className="mt-2 text-sm text-muted-foreground">Progreso: {Math.round(getProgressPercentage())}%</p>
				</div>
			</div>

			{/* Grid de tarjetas */}
			<div className="grid grid-cols-1 gap-6 w-full max-w-7xl md:grid-cols-2 xl:grid-cols-4">
				{cards.map((card, index) => (
					<Card
						key={index}
						className={cn(`
                            relative overflow-hidden transition-all duration-500 transform 
                            ${
															completedCards[index]
																? 'bg-gradient-to-br shadow-xl scale-100 from-primary/10 to-primary/20 border-primary hover:scale-105 bg-background'
																: readCards[index]
																? 'bg-gradient-to-br shadow-xl scale-100 from-secondary-light/20 to-secondary/30 border-secondary hover:scale-105 bg-background'
																: 'opacity-50 scale-95 bg-muted/30 border-muted'
														}
                            ${!readCards[index] && 'pointer-events-none'}
                        `)}
						role="article"
						aria-label={`Tarjeta ${card.title}: ${
							completedCards[index] ? 'completada' : readCards[index] ? 'disponible' : 'bloqueada'
						}`}>
						<CardHeader className="pb-3">
							<div className="flex justify-between items-center">
								<div
									className={`
                                    w-12 h-12 rounded-full flex items-center justify-center font-bold text-2xl
                                    transition-all duration-300 relative
                                    ${
																			completedCards[index]
																				? 'shadow-lg bg-primary text-primary-foreground'
																				: readCards[index]
																				? 'bg-secondary text-secondary-foreground'
																				: 'bg-muted-foreground text-background'
																		}
                                `}>
									{card.title}
									{completedCards[index] && (
										<CheckCircle className="absolute -top-1 -right-1 w-4 h-4 bg-white rounded-full text-secondary" />
									)}
									{!readCards[index] && (
										<Lock className="absolute -bottom-1 -right-1 w-3 h-3 text-background bg-muted-foreground rounded-full p-0.5" />
									)}
								</div>
								<Badge
									variant={completedCards[index] ? 'default' : readCards[index] ? 'secondary' : 'outline'}
									className={`
                                        transition-all duration-300
                                        ${
																					completedCards[index]
																						? 'shadow-md bg-primary text-primary-foreground'
																						: readCards[index]
																						? 'bg-secondary text-secondary-foreground'
																						: 'opacity-60'
																				}
                                    `}>
									{card.weight}
								</Badge>
							</div>
						</CardHeader>

						<CardContent className="space-y-4">
							<div className="space-y-3">
								<p
									className={`text-sm leading-relaxed ${
										readCards[index] ? 'text-foreground' : 'text-muted-foreground'
									}`}>
									{card.content}
								</p>

								<div className="p-3 rounded-lg border-l-4 bg-secondary/50 border-primary">
									<p className="mb-1 text-xs font-medium tracking-wider uppercase text-muted-foreground">Significado</p>
									<p
										className={`text-sm font-medium ${readCards[index] ? 'text-foreground' : 'text-muted-foreground'}`}>
										{card.meaning}
									</p>
								</div>
							</div>
						</CardContent>

						<CardFooter>
							<Button
								onClick={() => handleReadCard(index)}
								disabled={!readCards[index] || completedCards[index] || isAnimating}
								className={`
                                    w-full font-medium transition-all duration-300
                                    ${
																			completedCards[index]
																				? 'bg-primary/80 text-primary-foreground cursor-default'
																				: readCards[index]
																				? 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-md hover:shadow-lg transform hover:-translate-y-0.5'
																				: 'bg-muted text-muted-foreground cursor-not-allowed'
																		}
                                `}
								size="sm"
								aria-label={`${
									completedCards[index] ? 'Completado' : readCards[index] ? 'Marcar como leído' : 'No disponible'
								}`}>
								{completedCards[index] ? (
									<>
										<CheckCircle className="mr-2 w-4 h-4" />
										Completado
									</>
								) : readCards[index] ? (
									<>
										<Unlock className="mr-2 w-4 h-4" />
										Marcar como leído
									</>
								) : (
									<>
										<Lock className="mr-2 w-4 h-4" />
										No disponible
									</>
								)}
							</Button>
						</CardFooter>

						{/* Indicador de estado de la card */}
						{completedCards[index] ? (
							<div className="absolute top-2 right-2">
								<div className="w-3 h-3 rounded-full shadow-lg bg-primary" />
							</div>
						) : readCards[index] && !completedCards[index] ? (
							<div className="absolute top-2 right-2">
								<div className="w-3 h-3 rounded-full animate-pulse bg-secondary" />
							</div>
						) : null}
					</Card>
				))}
			</div>

			{/* Botón de reinicio */}
			<div className="pt-4">
				<Button
					onClick={handleReset}
					variant="outline"
					className="transition-all duration-300 border-primary text-primary hover:bg-primary hover:text-primary-foreground hover:scale-105"
					size="lg">
					<RotateCcw className="mr-2 w-4 h-4" />
					Reiniciar Modelo
				</Button>
			</div>
		</div>
	)
}

export default Gana
