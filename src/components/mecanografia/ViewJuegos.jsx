import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import dataNavbar from '../../data/dataNavbar.json'
import { Gamepad2, Play, Zap, Trophy, Star } from 'lucide-react'

export default function ViewJuegos() {
	const navigate = useNavigate()

	// Extraer los juegos del dataNavbar (ignorar el primer elemento que es solo informativo)
	const juegosSection = dataNavbar.NAVBAR.find(item => item.title === 'Juegos')
	const juegos = juegosSection?.dropDown?.slice(1) || [] // Ignorar el primer elemento

	const handleGameClick = route => {
		navigate(route)
	}

	// Iconos y colores para cada juego usando colores del root
	const gameConfig = {
		Juegos: {
			icon: <Gamepad2 className="w-8 h-8" />,
			gradient: 'from-primary to-primaryAccent',
			accent: 'border-primary/50',
			shadow: 'shadow-primary/25',
		},
		MasterType: {
			icon: <Zap className="w-8 h-8" />,
			gradient: 'from-secondary to-secondaryAccent',
			accent: 'border-secondary/50',
			shadow: 'shadow-secondary/25',
		},
		TypeSentence: {
			icon: <Trophy className="w-8 h-8" />,
			gradient: 'from-primaryLight to-primary',
			accent: 'border-primaryLight/50',
			shadow: 'shadow-primaryLight/25',
		},
	}

	return (
		<div className="p-6 min-h-screen">
			{/* Header con efecto gaming */}
			<div className="mb-12 text-center">
				<div className="inline-block relative">
					<h1 className="mb-4 text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primaryAccent">
						🎮 CENTRO DE JUEGOS
					</h1>
					<div className="absolute -inset-1 bg-gradient-to-r rounded-lg opacity-25 blur animate-pulse from-primary to-secondary"></div>
				</div>
				<p className="mx-auto max-w-2xl text-xl text-muted-foreground">
					Diviértete y mejora tus habilidades con nuestros juegos interactivos
				</p>
				<Badge variant="secondary" className="mt-4 text-secondary-foreground bg-secondary/20 border-secondary/50">
					<Star className="mr-1 w-4 h-4" />
					{juegos.length} Juegos Disponibles
				</Badge>
			</div>

			{/* Grid de tarjetas gaming */}
			<div className="grid gap-8 mx-auto max-w-7xl md:grid-cols-2 lg:grid-cols-3">
				{juegos.map((juego, index) => {
					const config = gameConfig[juego.title] || gameConfig['Juegos']

					return (
						<Card
							key={index}
							className={`group relative overflow-hidden border-2 ${config.accent} bg-card/50 backdrop-blur-sm hover:scale-105 transition-all duration-300 cursor-pointer hover:shadow-2xl ${config.shadow}`}
							onClick={() => handleGameClick(juego.route)}>
							{/* Efecto de brillo animado */}
							<div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/5 to-transparent -skew-x-12 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000"></div>

							{/* Header con gradiente */}
							<CardHeader className={`relative bg-gradient-to-r ${config.gradient} text-primary-foreground`}>
								<div className="flex justify-between items-center">
									<div className="text-primary-foreground/90">{config.icon}</div>
									<div className="flex gap-1">
										<div className="w-3 h-3 rounded-full bg-primary-foreground/30"></div>
										<div className="w-3 h-3 rounded-full bg-primary-foreground/30"></div>
										<div className="w-3 h-3 rounded-full bg-primary-foreground/30"></div>
									</div>
								</div>
								<CardTitle className="mt-4 text-2xl font-bold">{juego.title}</CardTitle>
							</CardHeader>

							{/* Contenido */}
							<CardContent className="p-6 text-card-foreground">
								<CardDescription className="text-base leading-relaxed text-muted-foreground">
									{juego.description}
								</CardDescription>

								{/* Estadísticas simuladas */}
								<div className="flex justify-between pt-4 mt-4 border-t border-border">
									<div className="text-center">
										<div className="text-sm text-muted-foreground">Dificultad</div>
										<div className="font-semibold text-primary">
											{juego.title === 'MasterType' ? 'Alta' : juego.title === 'TypeSentence' ? 'Media' : 'Baja'}
										</div>
									</div>
									<div className="text-center">
										<div className="text-sm text-muted-foreground">Tiempo</div>
										<div className="font-semibold text-secondary">5-15 min</div>
									</div>
								</div>
							</CardContent>

							{/* Footer con botón de acción */}
							<CardFooter className="p-6 pt-0">
								<Button
									className={`w-full bg-gradient-to-r ${config.gradient} hover:scale-105 transition-transform duration-200 font-semibold text-primary-foreground border-0 shadow-lg`}
									size="lg">
									<Play className="mr-2 w-5 h-5" />
									Jugar Ahora
								</Button>
							</CardFooter>
						</Card>
					)
				})}
			</div>

			{/* Footer decorativo */}
			<div className="mt-16 text-center">
				<div className="inline-flex gap-2 items-center text-muted-foreground">
					<Gamepad2 className="w-5 h-5" />
					<span>¡Que tengas una excelente sesión de juego!</span>
					<Gamepad2 className="w-5 h-5" />
				</div>
			</div>
		</div>
	)
}
