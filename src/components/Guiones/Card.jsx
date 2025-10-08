import { useState } from 'react'
import { toast } from 'sonner'
import { Copy, Eye, Check } from 'lucide-react'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Card as CardContainer, CardContent, CardFooter, CardHeader } from '../ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'

export default function Card({ tipologia, titulo, guiones }) {
	const [copied, setCopied] = useState(false)

	const copyScript = async () => {
		try {
			await navigator.clipboard.writeText(guiones)
			setCopied(true)
			toast.success('El guión ha sido copiado correctamente')

			// Resetear el estado después de 2 segundos
			setTimeout(() => {
				setCopied(false)
			}, 2000)
		} catch (err) {
			console.error('Error al copiar:', err)
			toast.error('Error al copiar el guión')
		}
	}

	return (
		<CardContainer className="m-auto group relative flex flex-col justify-between w-full max-w-md h-56 bg-gradient-to-br from-background via-card to-muted border-2 border-border/50 shadow-md transition-all duration-500 hover:shadow-2xl hover:shadow-primary/20 hover:-translate-y-2 hover:border-primary/30 hover:scale-[1.02] backdrop-blur-sm dato-buscado shadow-secondary">
			{/* Efecto de brillo sutil */}
			<div className="absolute inset-0 bg-gradient-to-br via-transparent rounded-lg opacity-0 transition-opacity duration-300 from-primary/5 to-secondary/5 group-hover:opacity-100" />

			<CardHeader className="relative py-3">
				<Badge
					variant="secondary"
					className="px-4 mx-auto text-xs font-bold bg-gradient-to-r shadow-lg transition-all duration-300 text-primary-foreground from-primary via-primary-accent to-primaryDark w-fit hover:shadow-primary/30 hover:scale-105">
					{tipologia}
				</Badge>
			</CardHeader>

			<CardContent className="overflow-hidden relative flex-1 px-4">
				<h3 className="mb-2 font-bold leading-tight text-center transition-colors duration-300 text-md text-foreground group-hover:text-primary">
					{titulo}
				</h3>
				<div className="overflow-hidden h-16 text-xs text-muted-foreground">
					<p className="leading-relaxed whitespace-pre-wrap">
						{guiones?.length > 150 ? `${guiones.substring(0, 150)}...` : guiones}
					</p>
				</div>
			</CardContent>

			<CardFooter className="flex relative gap-3 justify-center px-4 pt-4 pb-4 bg-gradient-to-r border-t backdrop-blur-sm from-muted/30 via-background to-muted/30 border-border/30">
				<Dialog>
					<DialogTrigger asChild>
						<Button
							variant="outline"
							size="sm"
							className="flex-1 shadow-md transition-all duration-300 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:scale-105">
							<Eye className="mr-1 w-4 h-4" />
							Ver
						</Button>
					</DialogTrigger>
					<DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto custom-scroll border-2 border-primary/20">
						<DialogHeader>
							<DialogTitle className="mb-4 text-xl font-bold text-center">
								<Badge
									variant="secondary"
									className="bg-gradient-to-r shadow-lg text-primary-foreground from-primary via-primary-accent to-primaryDark">
									{tipologia}
								</Badge>
							</DialogTitle>
							<DialogDescription asChild>
								<div>
									<h3 className="mb-6 text-lg font-semibold text-center text-foreground">{titulo}</h3>
									<div className="p-6 bg-gradient-to-br rounded-lg border shadow-inner from-muted/50 to-background border-border/50">
										<p className="text-base leading-relaxed whitespace-pre-wrap text-foreground">{guiones}</p>
									</div>
									<div className="flex justify-center mt-8">
										<Button
											onClick={copyScript}
											variant={copied ? 'default' : 'destructive'}
											size="lg"
											disabled={copied}
											className={`min-w-[180px] shadow-lg transition-all duration-300 ${
												copied
													? 'text-white bg-green-500 hover:bg-green-600'
													: 'bg-gradient-to-r from-primary to-primaryDark hover:shadow-primary/30'
											}`}>
											{copied ? (
												<>
													<Check className="mr-2 w-5 h-5" />
													¡Copiado!
												</>
											) : (
												<>
													<Copy className="mr-2 w-5 h-5" />
													Copiar Guión
												</>
											)}
										</Button>
									</div>
								</div>
							</DialogDescription>
						</DialogHeader>
					</DialogContent>
				</Dialog>

				<Button
					onClick={copyScript}
					variant={copied ? 'default' : 'destructive'}
					size="sm"
					disabled={copied}
					className={`flex-1 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300 ${
						copied
							? 'text-white bg-green-500 border-green-500 hover:bg-green-600'
							: 'bg-gradient-to-r from-primary to-primaryDark border-primary hover:shadow-primary/30'
					}`}>
					{copied ? (
						<>
							<Check className="mr-1 w-4 h-4" />
							¡Copiado!
						</>
					) : (
						<>
							<Copy className="mr-1 w-4 h-4" />
							Copiar
						</>
					)}
				</Button>
			</CardFooter>
		</CardContainer>
	)
}
