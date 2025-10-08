import { useState, useEffect } from 'react'
import { tipificador } from './BASES/DB_tipificador'
import { Home, Smartphone, CheckCircle, FileText, Wrench } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'

export default function TipificadorModern() {
	const [isActive, setIsActive] = useState(null)
	const [isClassAct, setIsClassAct] = useState(null)
	const [historySelect, setHistorySelect] = useState([])

	const stateTipificador = {
		servicio: null,
		proceso_calidad: null,
		motivo: null,
		submotivo: null,
		item: null,
	}

	const [selectedItems, setSelectedItems] = useState(stateTipificador)

	const infoFinal = {
		descripcion: null,
		desarrollo: null,
	}

	const [selectInfo, setSelectedInfo] = useState(infoFinal)

	useEffect(() => {
		if (selectedItems.item) {
			showInfo()
		}
	}, [selectedItems])

	const addClass = buttonId => {
		setIsActive(buttonId)
	}

	const select1 = tipificador.filter(e => e.SERVICIO === selectedItems.servicio)
	const element = select1.map(e2 => e2.PROCESO_CALIDAD)
	const option = [...new Set(element)]

	const select2 = tipificador.filter(
		e => e.SERVICIO === selectedItems.servicio && e.PROCESO_CALIDAD === selectedItems.proceso_calidad
	)
	const element2 = select2.map(e2 => e2.MOTIVO)
	const option2 = [...new Set(element2)]

	const select3 = tipificador.filter(
		e =>
			e.SERVICIO === selectedItems.servicio &&
			e.PROCESO_CALIDAD === selectedItems.proceso_calidad &&
			e.MOTIVO === selectedItems.motivo
	)
	const element3 = select3.map(e2 => e2.SUBMOTIVO)
	const option3 = [...new Set(element3)]

	const select4 = tipificador.filter(
		e =>
			e.SERVICIO === selectedItems.servicio &&
			e.PROCESO_CALIDAD === selectedItems.proceso_calidad &&
			e.MOTIVO === selectedItems.motivo &&
			e.SUBMOTIVO === selectedItems.submotivo
	)
	const element4 = select4.map(e2 => e2.ITEM)
	const option4 = [...new Set(element4)]

	const dataSelect = (service, value) => {
		if (service === 'proceso_calidad') {
			setSelectedItems(prev => {
				return {
					...prev,
					proceso_calidad: value,
					motivo: null,
					submotivo: null,
					item: null,
				}
			})
			setSelectedInfo(infoFinal)
		} else if (service === 'motivo') {
			setSelectedItems(prev => {
				return {
					...prev,
					motivo: value,
					submotivo: null,
					item: null,
				}
			})
			setSelectedInfo(infoFinal)
		} else if (service === 'submotivo') {
			setSelectedItems(prev => {
				return {
					...prev,
					submotivo: value,
					item: null,
				}
			})
			setSelectedInfo(infoFinal)
		} else {
			setSelectedItems(prev => {
				return {
					...prev,
					[service]: value,
				}
			})
		}
	}

	const showInfo = () => {
		const info = tipificador.find(
			e =>
				e.SERVICIO === selectedItems.servicio &&
				e.PROCESO_CALIDAD === selectedItems.proceso_calidad &&
				e.MOTIVO === selectedItems.motivo &&
				e.SUBMOTIVO === selectedItems.submotivo &&
				e.ITEM === selectedItems.item
		)
		setSelectedInfo(() => {
			return {
				descripcion: info.DESCRIPCION,
				desarrollo: info.DESARROLLO,
			}
		})
	}

	const resetSelect = () => {
		setSelectedItems(stateTipificador)
		setSelectedInfo(infoFinal)
		setIsActive(null)
		setIsClassAct(null)
	}

	const buttonActive = e => {
		const valorBoton = e.target.value
		setIsClassAct(valorBoton)
		setHistorySelect(prev => {
			const newHistory = [...prev, valorBoton]
			return [...new Set(newHistory)]
		})
	}

	const getButtonVariant = value => {
		if (isClassAct === value) return 'default'
		if (historySelect.includes(value)) return 'secondary'
		return 'outline'
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
			<div className="mx-auto">
				{/* Header */}
				<div className="px-4 m-auto mb-4 bg-white rounded-b-3xl border-b-2 border-primary w-fit">
					<h1 className="text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
						Tipificador
					</h1>
					<p className="mt-1 text-lg text-center text-muted-foreground">
						Sistema de tipificación para gestión de calidad de servicios
					</p>
				</div>

				<div className="grid grid-cols-1 gap-6 p-4 xl:grid-cols-12">
					{/* Service Selection */}
					<Card className="border-0 shadow-lg backdrop-blur-sm duration-1000 delay-200 xl:col-span-12 bg-card/80 animate-in fade-in-0 slide-in-from-left-4">
						<CardHeader className="pb-4">
							<CardTitle className="flex gap-2 items-center text-lg">
								<Wrench className="w-5 h-5 text-primary" />
								Selección de Servicio
							</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex flex-col gap-4 sm:flex-row">
								<Button
									variant={isActive === 1 ? 'default' : 'outline'}
									size="lg"
									className={`flex-1 h-16 text-md font-medium transition-all duration-300 shadow-lg ring-2 ring-primary/20 ${
										isActive === 1
											? 'bg-gradient-to-r from-primary to-primaryAccent hover:from-primaryDark hover:to-primary shadow-lg transform scale-105'
											: 'hover:scale-105 hover:shadow-md border-primary/20 hover:border-primary/50 hover:bg-primary/5'
									}`}
									onClick={() => {
										resetSelect()
										addClass(1)
										dataSelect('servicio', 'HOGAR')
									}}>
									<Home className="mr-3 w-6 h-6" />
									Hogar
								</Button>
								<Button
									variant={isActive === 2 ? 'default' : 'outline'}
									size="lg"
									className={`flex-1 h-16 text-md font-medium transition-all duration-300 shadow-lg ring-2 ring-primary/20 ${
										isActive === 2
											? 'bg-gradient-to-r from-primary to-primaryAccent hover:from-primaryDark hover:to-primary shadow-lg transform scale-105'
											: 'hover:scale-105 hover:shadow-md border-primary/20 hover:border-primary/50 hover:bg-primary/5'
									}`}
									onClick={() => {
										resetSelect()
										addClass(2)
										dataSelect('servicio', 'MÓVIL')
									}}>
									<Smartphone className="mr-3 w-6 h-6" />
									Móvil
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Selection Form */}
					<Card className="border-0 shadow-lg backdrop-blur-sm duration-1000 xl:col-span-7 bg-card/80 animate-in fade-in-0 slide-in-from-left-4 delay-400">
						<CardHeader>
							<CardTitle className="flex gap-2 items-center">
								<CheckCircle className="w-5 h-5 text-secondary" />
								Configuración de Tipificación
							</CardTitle>
							<CardDescription>Completa los campos para obtener la información específica</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							{/* Proceso Calidad */}
							<div className="space-y-2">
								<label className="flex gap-2 items-center text-sm font-medium text-foreground">
									<CheckCircle className="w-4 h-4 text-primary" />
									Proceso Calidad
								</label>
								<Select
									value={selectedItems.proceso_calidad || ''}
									onValueChange={value => dataSelect('proceso_calidad', value)}
									disabled={!selectedItems.servicio}>
									<SelectTrigger
										className={`w-full h-12 transition-all duration-300 shadow-lg ring-2 ring-primary/20 ${
											!selectedItems.servicio
												? 'border-2 border-muted bg-muted/50 text-muted-foreground cursor-not-allowed'
												: 'border-2 border-primary/40 bg-background hover:border-primary hover:bg-primary/5 hover:shadow-md focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer'
										}`}>
										<SelectValue placeholder="📋 Seleccione proceso de calidad..." />
									</SelectTrigger>
									<SelectContent>
										{option.map((e, index) => (
											<SelectItem key={selectedItems.servicio + e + index} value={e}>
												{e}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Motivo */}
							<div className="space-y-2">
								<label className="flex gap-2 items-center text-sm font-medium text-foreground">
									<CheckCircle className="w-4 h-4 text-primary" />
									Motivo
								</label>
								<Select
									value={selectedItems.motivo || ''}
									onValueChange={value => dataSelect('motivo', value)}
									disabled={!selectedItems.proceso_calidad}>
									<SelectTrigger
										className={`w-full h-12 transition-all duration-300 shadow-lg ring-2 ring-primary/20 ${
											!selectedItems.proceso_calidad
												? 'border-2 border-muted bg-muted/50 text-muted-foreground cursor-not-allowed'
												: 'border-2 border-primary/40 bg-background hover:border-primary hover:bg-primary/5 hover:shadow-md focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer'
										}`}>
										<SelectValue placeholder="🎯 Seleccione motivo..." />
									</SelectTrigger>
									<SelectContent>
										{option2.map((e, index) => (
											<SelectItem key={selectedItems.servicio + e + index} value={e}>
												{e}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Submotivo */}
							<div className="space-y-2">
								<label className="flex gap-2 items-center text-sm font-medium text-foreground">
									<CheckCircle className="w-4 h-4 text-primary" />
									Submotivo
								</label>
								<Select
									value={selectedItems.submotivo || ''}
									onValueChange={value => dataSelect('submotivo', value)}
									disabled={!selectedItems.motivo}>
									<SelectTrigger
										className={`w-full h-12 transition-all duration-300 shadow-lg ring-2 ring-primary/20 ${
											!selectedItems.motivo
												? 'border-2 border-muted bg-muted/50 text-muted-foreground cursor-not-allowed'
												: 'border-2 border-primary/40 bg-background hover:border-primary hover:bg-primary/5 hover:shadow-md focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer'
										}`}>
										<SelectValue placeholder="📝 Seleccione submotivo..." />
									</SelectTrigger>
									<SelectContent>
										{option3.map((e, index) => (
											<SelectItem key={selectedItems.servicio + e + index} value={e}>
												{e}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							{/* Error Crítico */}
							<div className="space-y-3">
								<label className="flex gap-2 items-center text-sm font-medium text-foreground">
									<CheckCircle className="w-4 h-4 text-destructive" />
									Error Crítico
								</label>
								<div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
									{option4.map((e, index) => (
										<Button
											key={selectedItems.servicio + e + index}
											variant={getButtonVariant(e)}
											value={e}
											className={`h-14 text-sm font-medium transition-all duration-300 hover:scale-105 border-2 shadow-lg ring-2 ring-primary/20 ${
												!selectedItems.submotivo
													? 'border-muted bg-muted/50 text-muted-foreground cursor-not-allowed hover:scale-100'
													: getButtonVariant(e) === 'default'
													? 'bg-primary hover:bg-primaryDark border-primary text-primary-foreground shadow-lg'
													: getButtonVariant(e) === 'secondary'
													? 'bg-secondary/20 text-secondary hover:bg-secondary/30 border-secondary/60 hover:border-secondary hover:shadow-md'
													: 'border-primary/40 hover:border-primary hover:bg-primary/10 hover:text-primary hover:shadow-md bg-background'
											}`}
											onClick={event => {
												buttonActive(event)
												dataSelect('item', e)
											}}
											disabled={!selectedItems.submotivo}>
											<p className="text-sm">
												{!selectedItems.submotivo ? '🔒' : '⚠️'} {e}
											</p>
										</Button>
									))}
								</div>
							</div>

							{/* Reset Button */}
							<div className="pt-4">
								<Button
									variant="outline"
									onClick={resetSelect}
									className="w-full h-14 text-base font-medium border-2 ring-2 shadow-lg transition-all duration-300 border-destructive/50 text-destructive hover:bg-destructive/15 hover:border-destructive hover:shadow-md hover:scale-105 bg-primary/5 ring-primary/20">
									🗑️ Limpiar Selección
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Information Display */}
					<Card className="border-0 shadow-lg backdrop-blur-sm duration-1000 xl:col-span-5 bg-card/80 animate-in fade-in-0 slide-in-from-right-4 delay-600">
						<CardHeader>
							<CardTitle className="flex gap-2 items-center">
								<FileText className="w-5 h-5 text-secondary" />
								Información Detallada
							</CardTitle>
							<CardDescription>Detalles de la tipificación seleccionada</CardDescription>
						</CardHeader>
						<CardContent className="space-y-6">
							{/* Current Selection */}
							<div className="space-y-3">
								<h4 className="text-sm font-medium text-foreground">Selección Actual:</h4>
								<div className="flex flex-wrap gap-2">
									{selectedItems.servicio && (
										<Badge
											variant="secondary"
											className="px-3 py-2 font-medium border-2 bg-secondary/30 text-secondary-foreground border-secondary/60">
											🏠 {selectedItems.servicio}
										</Badge>
									)}
									{selectedItems.proceso_calidad && (
										<Badge
											variant="secondary"
											className="px-3 py-2 font-medium border-2 bg-secondary/30 text-secondary-foreground border-secondary/60">
											📋 {selectedItems.proceso_calidad}
										</Badge>
									)}
									{selectedItems.motivo && (
										<Badge
											variant="secondary"
											className="px-3 py-2 font-medium border-2 bg-secondary/30 text-secondary-foreground border-secondary/60">
											🎯 {selectedItems.motivo}
										</Badge>
									)}
									{selectedItems.submotivo && (
										<Badge
											variant="secondary"
											className="px-3 py-2 font-medium border-2 bg-secondary/30 text-secondary-foreground border-secondary/60">
											📝 {selectedItems.submotivo}
										</Badge>
									)}
									{selectedItems.item && (
										<Badge
											variant="default"
											className="px-3 py-2 font-medium border-2 bg-destructive/30 text-destructive-foreground border-destructive/60">
											⚠️ {selectedItems.item}
										</Badge>
									)}
								</div>
							</div>

							<Separator />

							{/* Description */}
							<div className="space-y-3">
								<h4 className="flex gap-2 items-center text-sm font-medium text-foreground">
									<FileText className="w-4 h-4 text-primary" />
									Descripción
								</h4>
								<div className="min-h-[100px] p-4 bg-gradient-to-br from-primary/5 to-primarySoft/10 rounded-lg border border-primary/10">
									<p className="text-sm leading-relaxed text-foreground">
										{selectInfo.descripcion || 'Selecciona una tipificación completa para ver la descripción.'}
									</p>
								</div>
							</div>

							{/* Development */}
							<div className="space-y-3">
								<h4 className="flex gap-2 items-center text-sm font-medium text-foreground">
									<Wrench className="w-4 h-4 text-secondary" />
									Desarrollo
								</h4>
								<div className="min-h-[100px] p-4 bg-gradient-to-br from-secondary/5 to-secondarySoft/10 rounded-lg border border-secondary/10">
									<p className="text-sm leading-relaxed text-foreground">
										{selectInfo.desarrollo || 'Selecciona una tipificación completa para ver el desarrollo.'}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	)
}
