import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

const CalculadoraDescuentos = () => {
	const [alternativas, setAlternativas] = useState([{ valPrin: '', valAdi: '', valTotal: '', rentaMensual: {} }])

	const moneyFormatter = new Intl.NumberFormat('es-CO')

	const sanitizeCurrencyInput = rawValue => {
		if (typeof rawValue !== 'string') return ''
		// Elimina símbolos de moneda, puntos, comas, espacios u otros caracteres no numéricos
		const digitsOnly = rawValue.replace(/[^0-9]/g, '')
		return digitsOnly
	}

	const handleCurrencyPaste = (event, index, field) => {
		event.preventDefault()
		const clipboardText = (event.clipboardData || window.clipboardData).getData('text') || ''
		const cleaned = sanitizeCurrencyInput(clipboardText)
		const input = event.target
		const currentValue = typeof input.value === 'string' ? input.value : ''
		const selectionStart = input.selectionStart ?? currentValue.length
		const selectionEnd = input.selectionEnd ?? currentValue.length
		const merged = `${currentValue.slice(0, selectionStart)}${cleaned}${currentValue.slice(selectionEnd)}`
		const newAlternativas = [...alternativas]
		newAlternativas[index][field] = sanitizeCurrencyInput(merged)
		setAlternativas(newAlternativas)
	}

	const handleValPrinChange = (event, index) => {
		const newAlternativas = [...alternativas]
		newAlternativas[index].valPrin = sanitizeCurrencyInput(event.target.value)
		setAlternativas(newAlternativas)
	}

	const handleValAdiChange = (event, index) => {
		const newAlternativas = [...alternativas]
		newAlternativas[index].valAdi = sanitizeCurrencyInput(event.target.value)
		setAlternativas(newAlternativas)
	}

	const calcularTotal = index => {
		const valPrin = parseInt(alternativas[index].valPrin) || 0
		const valAdi = parseInt(alternativas[index].valAdi) || 0
		const total = valPrin + valAdi
		const descuentos = [0.9, 0.85, 0.8, 0.75, 0.7, 0.65, 0.5]

		const nuevosValores = {}
		descuentos.forEach((descuento, i) => {
			const rentaMensualDescuento = valPrin * descuento
			const rentaMasAdicionales = rentaMensualDescuento + valAdi
			const ahorroMensual = total - rentaMasAdicionales
			nuevosValores[`d${(i + 1) * 5}`] = {
				rentaMensual: rentaMensualDescuento,
				rentaMasAdicionales: rentaMasAdicionales,
				ahorroMensual: ahorroMensual,
			}
		})

		const newAlternativas = [...alternativas]
		newAlternativas[index].valTotal = total.toString()
		newAlternativas[index].rentaMensual = nuevosValores
		setAlternativas(newAlternativas)
	}

	const agregarAlternativa = () => {
		const nuevaAlternativa = {
			valPrin: '',
			valAdi: '',
			valTotal: '',
			rentaMensual: {},
		}
		setAlternativas([...alternativas, nuevaAlternativa])
	}

	const resetearValores = () => {
		setAlternativas([{ valPrin: '', valAdi: '', valTotal: '', rentaMensual: {} }])
	}

	return (
		<div className="flex overflow-y-auto overflow-x-hidden flex-col justify-start items-center px-4  w-full min-h-screen text-foreground bg-[radial-gradient(circle_800px_at_100%_200px,#ff8a9d,transparent)] dark:bg-[radial-gradient(circle_800px_at_100%_200px,#472c2c,transparent)]">
			<div className="px-4 mb-4 bg-white rounded-b-3xl border-b-2 border-primary">
				<h1 className="py-1 text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
					Calculadora de Descuentos
				</h1>
			</div>

			<div className="space-y-8 w-full max-w-6xl">
				{alternativas.map((alternativa, index) => (
					<Card key={index} className="shadow-lg transition-all duration-300 bg-card border-border hover:shadow-xl">
						<CardContent className="p-6 space-y-6">
							{/* Formulario de entrada */}
							<Card className="bg-primary text-primary-foreground">
								<CardContent className="p-6">
									<table className="w-full table-fixed">
										<thead>
											<tr>
												<th className="px-3 py-2 text-sm font-bold text-left uppercase">Servicios Principales</th>
												<th className="px-3 py-2 text-sm font-bold text-left uppercase">Servicios Adicionales</th>
												<th className="px-3 py-2 text-sm font-bold text-left uppercase">Total de renta</th>
												<th className="px-3 py-2 text-sm font-bold text-center uppercase">Acción</th>
											</tr>
										</thead>
										<tbody>
											<tr>
												<td className="px-3 py-2 align-top">
													<Input
														id={`servPrin-a${index}`}
														name={`valPrinA${index}`}
														value={
															alternativa.valPrin
																? `$ ${moneyFormatter.format(parseInt(alternativa.valPrin) || 0)}`
																: ''
														}
														placeholder={`Alternativa ${index + 1}`}
														onChange={e => handleValPrinChange(e, index)}
														onPaste={e => handleCurrencyPaste(e, index, 'valPrin')}
														inputMode="numeric"
														pattern="[0-9]*"
														className="w-full bg-background text-foreground border-input focus:ring-primary"
													/>
												</td>
												<td className="px-3 py-2 align-top">
													<Input
														id={`servAdi-a${index}`}
														name={`valAdiA${index}`}
														value={
															alternativa.valAdi ? `$ ${moneyFormatter.format(parseInt(alternativa.valAdi) || 0)}` : ''
														}
														placeholder={`Alternativa ${index + 1}`}
														onChange={e => handleValAdiChange(e, index)}
														onPaste={e => handleCurrencyPaste(e, index, 'valAdi')}
														inputMode="numeric"
														pattern="[0-9]*"
														className="w-full bg-background text-foreground border-input focus:ring-primary"
													/>
												</td>
												<td className="px-3 py-2 align-top">
													<Input
														id={`servTotal-a${index}`}
														placeholder={`Alternativa ${index + 1}`}
														value={`$ ${moneyFormatter.format(alternativa.valTotal)}`}
														readOnly
														className="w-full cursor-not-allowed bg-muted text-muted-foreground"
													/>
												</td>
												<td className="px-3 py-2 text-center">
													<Button
														id={`boton-a${index}`}
														onClick={() => calcularTotal(index)}
														className="px-6 py-2 font-bold uppercase bg-background text-foreground hover:bg-accent hover:text-accent-foreground">
														Calcular
													</Button>
												</td>
											</tr>
										</tbody>
									</table>
								</CardContent>
							</Card>

							{/* Resultados */}
							<Card className="bg-card">
								<CardContent>
									<table className="w-full">
										<thead>
											<tr>
												<th className="px-3 py-2 text-sm font-bold text-center uppercase">% Descuento</th>
												<th className="px-3 py-2 text-sm font-bold text-center uppercase">Renta mensual</th>
												<th className="px-3 py-2 text-sm font-bold text-center uppercase">Renta + adicionales</th>
												<th className="px-3 py-2 text-sm font-bold text-center uppercase">Ahorro mensual</th>
											</tr>
										</thead>
										<tbody>
											{['10%', '15%', '20%', '25%', '30%', '35%', '50%'].map((porcentaje, i) => {
												const key = `d${(i + 1) * 5}`
												return (
													<tr key={key} className="border-b border-border">
														<td className="px-3 py-2 text-center text-muted-foreground">{porcentaje}</td>
														<td className="px-3 py-2">
															<Input
																type="text"
																value={`$ ${moneyFormatter.format(alternativa.rentaMensual[key]?.rentaMensual || 0)}`}
																readOnly
																className="w-full text-center cursor-not-allowed bg-muted text-muted-foreground"
															/>
														</td>
														<td className="px-3 py-2">
															<Input
																type="text"
																value={`$ ${moneyFormatter.format(
																	alternativa.rentaMensual[key]?.rentaMasAdicionales || 0
																)}`}
																readOnly
																className="w-full text-center cursor-not-allowed bg-muted text-muted-foreground"
															/>
														</td>
														<td className="px-3 py-2">
															<Input
																type="text"
																value={`$ ${moneyFormatter.format(alternativa.rentaMensual[key]?.ahorroMensual || 0)}`}
																readOnly
																className="w-full text-center cursor-not-allowed bg-muted text-muted-foreground"
															/>
														</td>
													</tr>
												)
											})}
										</tbody>
									</table>
								</CardContent>
							</Card>
						</CardContent>
					</Card>
				))}

				{/* Botones de acción */}
				<div className="flex justify-center space-x-4">
					<Button
						type="button"
						onClick={resetearValores}
						variant="destructive"
						className="px-6 py-3 text-base font-bold uppercase bg-destructive text-destructive-foreground hover:bg-destructive/90">
						Reiniciar Valores
					</Button>
					<Button
						type="button"
						onClick={agregarAlternativa}
						className="px-6 py-3 text-base font-bold uppercase bg-primary text-primary-foreground hover:bg-primary/90">
						Agregar Alternativa
					</Button>
				</div>
			</div>
		</div>
	)
}

export default CalculadoraDescuentos
