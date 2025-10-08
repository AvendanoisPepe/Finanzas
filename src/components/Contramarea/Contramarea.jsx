import React, { useState } from 'react'
import tipificadorData from './BASES/contramarea.json'
import { Search, FileText, AlertCircle, ExternalLink, ChevronDown, Filter, Sparkles } from 'lucide-react'

export default function Contramarea() {
	const [selectedCategoria, setSelectedCategoria] = useState('')
	const [selectedTipologia, setSelectedTipologia] = useState('')
	const [selectedData, setSelectedData] = useState(null)

	const categorias = [...new Set(tipificadorData.map(item => item.categoria))]
	const tipologias = selectedCategoria
		? [...new Set(tipificadorData.filter(item => item.categoria === selectedCategoria).map(item => item.tipologia))]
		: []

	const handleCategoriaChange = categoria => {
		setSelectedCategoria(categoria)
		setSelectedTipologia('')
		setSelectedData(null)
	}

	const handleTipologiaChange = e => {
		const tipologia = e.target.value
		setSelectedTipologia(tipologia)
		const data = tipificadorData.find(item => item.categoria === selectedCategoria && item.tipologia === tipologia)
		setSelectedData(data)
	}

	const getCategoriaIcon = categoria => {
		switch (categoria) {
			case 'HOGAR':
				return '🏠'
			case 'MÓVIL':
				return '📱'
			case 'ADCIONALES':
				return '⭐'
			default:
				return '📋'
		}
	}

	const getCategoriaColor = categoria => {
		switch (categoria) {
			case 'HOGAR':
				return 'from-primary to-primaryDark'
			case 'MÓVIL':
				return 'from-secondary to-secondaryDark'
			case 'ADCIONALES':
				return 'from-primaryAccent to-primary'
			default:
				return 'from-gray-500 to-gray-600'
		}
	}

	const getCategoriaDescription = categoria => {
		switch (categoria) {
			case 'HOGAR':
				return 'Servicios residenciales'
			case 'MÓVIL':
				return 'Telefonía móvil'
			case 'ADCIONALES':
				return 'Servicios complementarios'
			default:
				return 'Servicios'
		}
	}

	return (
		<div className="min-h-screen bg-gradient-to-br via-orange-50 to-red-50/50 from-slate-50/50">
			{/* Header */}
			<div className="mx-auto max-w-7xl">
				<div className="p-2 px-4 m-auto mb-4 bg-white rounded-b-3xl border-b-2 border-primary w-fit">
					<h1 className="text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
						Contramarea
					</h1>
				</div>

				{/* Main Content */}
				<div className="grid grid-cols-1 gap-4 p-4 xl:grid-cols-12">
					{/* Sidebar - Categories and Filters */}
					<div className="space-y-4 xl:col-span-4">
						{/* Categories Section */}
						<div className="p-4 rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
							<div className="flex gap-2 items-center mb-4">
								<div className="p-1.5 bg-primary/10 rounded-lg">
									<Filter className="w-4 h-4 text-primary" />
								</div>
								<h2 className="text-lg font-semibold text-gray-800">Categorías</h2>
							</div>

							<div className="space-y-2">
								{categorias.map((categoria, index) => (
									<button
										key={index}
										onClick={() => handleCategoriaChange(categoria)}
										className={`w-full text-left p-3 rounded-xl border-2 transition-all duration-300 transform hover:scale-[1.01] hover:shadow-md ring-2 ring-secondary/20 ${
											selectedCategoria === categoria
												? 'border-primary bg-gradient-to-r ' +
												  getCategoriaColor(categoria) +
												  ' text-white shadow-lg scale-[1.01]'
												: 'border-gray-200/50 bg-gradient-to-r from-gray-50 to-white text-gray-700 hover:border-primary/30 hover:from-primary/5 hover:to-secondary/5'
										}`}>
										<div className="flex justify-between items-center">
											<div className="flex gap-3 items-center">
												<span className="text-xl transition-transform duration-300 transform hover:scale-110">
													{getCategoriaIcon(categoria)}
												</span>
												<div>
													<span className="block text-sm font-semibold">{categoria}</span>
													<span
														className={`text-xs ${
															selectedCategoria === categoria ? 'text-white/80' : 'text-gray-500'
														}`}>
														{getCategoriaDescription(categoria)}
													</span>
												</div>
											</div>
											{selectedCategoria === categoria && (
												<div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
											)}
										</div>
									</button>
								))}
							</div>
						</div>

						{/* Tipology Selector */}
						<div className="p-4 rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
							<div className="flex gap-2 items-center mb-4">
								<div className="p-1.5 bg-secondary/10 rounded-lg">
									<Search className="w-4 h-4 text-secondary" />
								</div>
								<h3 className="text-lg font-semibold text-gray-800">Tipología</h3>
							</div>

							<div className="relative">
								<select
									value={selectedTipologia}
									onChange={handleTipologiaChange}
									disabled={!selectedCategoria}
									className="p-3 w-full text-sm font-medium text-gray-700 bg-gradient-to-r from-gray-50 to-white rounded-xl border shadow-inner transition-all duration-300 appearance-none cursor-pointer border-gray-200/50 focus:border-secondary focus:from-white focus:to-secondary/5 focus:outline-none focus:ring-2 focus:ring-secondary/20 disabled:opacity-50 disabled:cursor-not-allowed">
									<option value="">
										{selectedCategoria ? 'Seleccione una tipología...' : 'Primero seleccione una categoría'}
									</option>
									{tipologias.map((tip, index) => (
										<option key={index} value={tip}>
											{tip}
										</option>
									))}
								</select>
								<ChevronDown className="absolute right-3 top-1/2 w-4 h-4 text-gray-400 transition-transform duration-300 transform -translate-y-1/2 pointer-events-none" />
							</div>
						</div>
					</div>

					{/* Main Content Area */}
					<div className="space-y-4 xl:col-span-8">
						{selectedData ? (
							<div className="space-y-4 animate-slide-in">
								{/* Content Card */}
								<div className="p-5 rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
									<div className="flex gap-3 items-center mb-4">
										<div className="p-2 rounded-xl bg-secondary/10">
											<FileText className="w-5 h-5 text-secondary" />
										</div>
										<h3 className="text-lg font-bold text-gray-800">Contenido</h3>
									</div>
									<div className="p-5 bg-gradient-to-br rounded-xl border-l-4 shadow-inner from-secondary/10 via-secondary/5 to-primary/5 border-secondary">
										<p className="text-sm font-medium leading-relaxed text-gray-700">{selectedData.contenido}</p>
									</div>
								</div>

								{/* Observations Card */}
								<div className="p-5 rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
									<div className="flex gap-3 items-center mb-4">
										<div className="p-2 rounded-xl bg-primaryAccent/10">
											<AlertCircle className="w-5 h-5 text-primaryAccent" />
										</div>
										<h3 className="text-lg font-bold text-gray-800">Observaciones</h3>
									</div>
									<div className="p-5 bg-gradient-to-br rounded-xl border-l-4 shadow-inner from-primaryAccent/10 via-primary/5 to-secondary/5 border-primaryAccent">
										<div className="space-y-2">
											{selectedData.observaciones.split('\n').map((line, index) => (
												<p key={index} className="text-sm font-medium leading-relaxed text-gray-700">
													{line.startsWith('http') ? (
														<a
															href={line}
															target="_blank"
															rel="noopener noreferrer"
															className="font-semibold underline transition-colors duration-300 text-primary hover:text-primaryDark decoration-2 underline-offset-2">
															{line}
														</a>
													) : (
														line
													)}
												</p>
											))}
										</div>
									</div>
								</div>

								{/* Link Card */}
								<div className="p-5 rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
									<div className="flex gap-3 items-center mb-4">
										<div className="p-2 rounded-xl bg-primary/10">
											<ExternalLink className="w-5 h-5 text-primary" />
										</div>
										<h3 className="text-lg font-bold text-gray-800">Enlace</h3>
									</div>
									<div className="p-5 bg-gradient-to-br rounded-xl border-l-4 shadow-inner from-primary/10 via-primaryAccent/5 to-secondary/5 border-primary">
										{selectedData.link ? (
											<a
												href={selectedData.link}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex gap-2 items-center px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-primary to-primaryDark rounded-xl shadow-md transition-all duration-300 transform hover:from-primaryDark hover:to-primary hover:shadow-lg hover:scale-105">
												<ExternalLink className="w-4 h-4" />
												Acceder al enlace
											</a>
										) : (
											<div className="flex gap-2 items-center text-gray-600">
												<div className="w-4 h-4 bg-gray-300 rounded-full"></div>
												<span className="text-sm font-semibold">No hay enlace disponible</span>
											</div>
										)}
									</div>
								</div>
							</div>
						) : (
							<div className="p-10 text-center rounded-2xl border shadow-lg backdrop-blur-sm transition-all duration-300 bg-white/80 border-white/20 hover:shadow-xl">
								<div className="space-y-4 animate-bounce-in">
									<div className="relative">
										<div className="flex justify-center items-center mx-auto w-20 h-20 bg-gradient-to-br rounded-full shadow-inner from-primary/20 via-secondary/20 to-primaryAccent/20">
											<Search className="w-10 h-10 text-primary" />
										</div>
										<div className="flex absolute -top-1 -right-1 justify-center items-center w-6 h-6 rounded-full bg-secondary">
											<Sparkles className="w-3 h-3 text-white" />
										</div>
									</div>
									<h3 className="text-xl font-bold text-gray-700">Seleccione una opción</h3>
									<p className="mx-auto max-w-md text-sm leading-relaxed text-gray-500">
										Comience seleccionando una <strong className="text-primary">categoría</strong> y luego una{' '}
										<strong className="text-secondary">tipología</strong> para acceder a la información detallada del
										sistema.
									</p>
									<div className="flex justify-center">
										<div className="w-12 h-0.5 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Custom Styles */}
			<style jsx>{`
				@keyframes fade-in {
					from {
						opacity: 0;
						transform: translateY(-20px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				@keyframes slide-in {
					from {
						opacity: 0;
						transform: translateX(20px);
					}
					to {
						opacity: 1;
						transform: translateX(0);
					}
				}

				@keyframes bounce-in {
					0% {
						opacity: 0;
						transform: scale(0.3);
					}
					50% {
						transform: scale(1.05);
					}
					70% {
						transform: scale(0.9);
					}
					100% {
						opacity: 1;
						transform: scale(1);
					}
				}

				.animate-fade-in {
					animation: fade-in 0.8s ease-out;
				}

				.animate-slide-in {
					animation: slide-in 0.5s ease-out;
				}

				.animate-bounce-in {
					animation: bounce-in 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55);
				}
			`}</style>
		</div>
	)
}
