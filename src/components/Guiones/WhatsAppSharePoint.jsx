import { useEffect, useState } from 'react'
import { useIsAuthenticated } from '@azure/msal-react'
import readXlsxFile from 'read-excel-file'
import { toast } from 'sonner'
import { RefreshCw, Globe, Download } from 'lucide-react'
import Loader1 from '../Loaders/Loader1'
import Card from './Card'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import MicrosoftAuth from '../Auth/MicrosoftAuth'
import { sharepointService } from '../../services/sharepointService'

export default function GuionesWhatsAppSharePoint() {
	const [dataDb, setDataDb] = useState([])
	const [isLoading, setIsLoading] = useState(false)
	const [error, setError] = useState(null)
	const [sharePointUrl, setSharePointUrl] = useState('https://atentoglobal-my.sharepoint.com/:x:/g/personal/nestor_gomez_co_atento_com/EWl88SQUeRdPlVRrXpY6npABHnAXrgapwCodcLkODvhUkA?e=Ty7V5p')
	const isAuthenticated = useIsAuthenticated()

	useEffect(() => {
		// Solo cargar automáticamente si el usuario está autenticado
		if (isAuthenticated && sharePointUrl) {
			loadExcelFromSharePoint()
		}
	}, [isAuthenticated])

	const loadExcelFromSharePoint = async () => {
		if (!isAuthenticated) {
			toast.error('Debes iniciar sesión primero')
			return
		}

		if (!sharePointUrl.trim()) {
			toast.error('Debes proporcionar una URL de SharePoint')
			return
		}

		setIsLoading(true)
		setError(null)

		try {
			console.log('🔍 Cargando Excel desde SharePoint:', sharePointUrl)
			
			// Descargar el archivo desde SharePoint
			const arrayBuffer = await sharepointService.downloadExcelFromSharePoint(sharePointUrl)
			
			// Convertir ArrayBuffer a Blob
			const blob = new Blob([arrayBuffer], { 
				type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
			})
			
			// Leer el archivo Excel
			const contenidoExcel = await readXlsxFile(blob)
			console.log('📊 Contenido Excel leído:', contenidoExcel)

			// Procesar el contenido del Excel
			const [headerRow, ...dataRows] = contenidoExcel

			// Validar la estructura del archivo
			if (headerRow[0] !== 'TIPOLOGIA' || headerRow[1] !== 'TITULO' || headerRow[2] !== 'GUIONES') {
				throw new Error('El archivo Excel no tiene la estructura correcta. Se esperan columnas: TIPOLOGIA, TITULO, GUIONES')
			}

			// Convertir filas a objetos
			const arrObjetos = dataRows.map(row => {
				const objeto = {}
				row.forEach((value, index) => {
					objeto[headerRow[index]] = value
				})
				return objeto
			})

			console.log('✅ Datos procesados:', arrObjetos)
			setDataDb(arrObjetos)
			toast.success(`Se cargaron ${arrObjetos.length} guiones desde SharePoint`)
			
		} catch (err) {
			console.error('Error al cargar desde SharePoint:', err)
			setError(err.message)
			toast.error(`Error al cargar los datos: ${err.message}`)
		} finally {
			setIsLoading(false)
		}
	}

	const handleUrlChange = (e) => {
		setSharePointUrl(e.target.value)
	}

	const loadSampleData = () => {
		// Datos de ejemplo para testing
		const sampleData = [
			{
				TIPOLOGIA: 'EJEMPLO',
				TITULO: 'Saludo inicial',
				GUIONES: 'Buenos días, gracias por contactarnos. Mi nombre es [NOMBRE] y estaré encantado/a de ayudarte el día de hoy. ¿En qué puedo asistirte?'
			},
			{
				TIPOLOGIA: 'EJEMPLO',
				TITULO: 'Despedida',
				GUIONES: 'Ha sido un placer atenderte. Si tienes alguna otra consulta, no dudes en contactarnos. ¡Que tengas un excelente día!'
			}
		]
		setDataDb(sampleData)
		toast.success('Datos de ejemplo cargados')
	}

	return (
		<div className="flex relative flex-col items-center p-6 w-full h-full">
			{/* Título principal */}
			<div className="mt-8 mb-8">
				<h1 className="text-6xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-primary">
					Guiones SharePoint
				</h1>
				<p className="mt-2 text-lg text-center text-muted-foreground">
					Carga guiones directamente desde SharePoint Online
				</p>
			</div>

			{/* Panel de autenticación y configuración */}
			<div className="w-full max-w-4xl mb-6 space-y-4">
				{/* Autenticación */}
				<div className="p-4 border rounded-lg bg-card">
					<h3 className="mb-3 text-lg font-semibold">1. Autenticación Microsoft</h3>
					<MicrosoftAuth />
				</div>

				{/* Configuración de URL */}
				{isAuthenticated && (
					<div className="p-4 border rounded-lg bg-card">
						<h3 className="mb-3 text-lg font-semibold">2. URL de SharePoint</h3>
						<div className="flex gap-2">
							<Input
								type="url"
								placeholder="Pega aquí la URL de SharePoint del archivo Excel"
								value={sharePointUrl}
								onChange={handleUrlChange}
								className="flex-1"
							/>
							<Button
								onClick={loadExcelFromSharePoint}
								disabled={isLoading || !sharePointUrl.trim()}
								className="bg-gradient-to-r from-primary to-secondary hover:shadow-lg">
								<Download className="w-4 h-4 mr-2" />
								{isLoading ? 'Cargando...' : 'Cargar'}
							</Button>
						</div>
						<p className="mt-2 text-sm text-muted-foreground">
							Ejemplo: https://tuempresa-my.sharepoint.com/:x:/g/personal/...
						</p>
					</div>
				)}

				{/* Botones adicionales */}
				<div className="flex gap-2 justify-center">
					<Button
						onClick={loadSampleData}
						variant="outline"
						size="sm">
						Cargar datos de ejemplo
					</Button>
					{dataDb.length > 0 && (
						<Button
							onClick={loadExcelFromSharePoint}
							variant="outline"
							size="sm"
							disabled={isLoading || !isAuthenticated}>
							<RefreshCw className="w-4 h-4 mr-1" />
							Recargar
						</Button>
					)}
				</div>
			</div>

			{/* Contenedor principal */}
			<div className="w-full max-w-7xl h-[calc(100vh-400px)] border-2 border-primary/20 rounded-2xl bg-gradient-to-br from-background via-muted to-background shadow-2xl shadow-primary/10 p-6 overflow-y-auto custom-scroll">
				{isLoading ? (
					<div className="flex justify-center items-center h-full">
						<div className="text-center">
							<Loader1 />
							<p className="mt-4 text-muted-foreground">Conectando con SharePoint...</p>
						</div>
					</div>
				) : error ? (
					<div className="flex flex-col justify-center items-center h-full">
						<div className="flex flex-col items-center p-8 space-y-6 bg-gradient-to-br rounded-2xl border-2 shadow-2xl backdrop-blur-sm from-background via-card to-muted border-destructive/20 shadow-destructive/10">
							<div className="text-6xl animate-pulse">❌</div>
							<h2 className="text-2xl font-bold text-destructive">Error al cargar desde SharePoint</h2>
							<p className="max-w-md leading-relaxed text-center text-muted-foreground">{error}</p>
							<div className="flex gap-2">
								<Button
									onClick={loadExcelFromSharePoint}
									variant="destructive"
									size="lg"
									disabled={!isAuthenticated}
									className="bg-gradient-to-r transition-all duration-300 from-destructive to-destructive/80 hover:shadow-lg hover:scale-105">
									<RefreshCw className="mr-2 w-4 h-4" />
									REINTENTAR
								</Button>
								<Button
									onClick={loadSampleData}
									variant="outline"
									size="lg">
									<Globe className="mr-2 w-4 h-4" />
									USAR EJEMPLO
								</Button>
							</div>
						</div>
					</div>
				) : dataDb.length > 0 ? (
					<div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
						{dataDb.map((item, index) => (
							<Card key={index} tipologia={item.TIPOLOGIA} titulo={item.TITULO} guiones={item.GUIONES} />
						))}
					</div>
				) : (
					<div className="flex flex-col justify-center items-center h-full">
						<div className="flex flex-col items-center p-8 space-y-6 bg-gradient-to-br rounded-2xl border-2 shadow-2xl backdrop-blur-sm from-background via-card to-muted border-border/30 shadow-muted-foreground/5">
							<div className="text-6xl animate-bounce text-muted-foreground/70">📄</div>
							<h2 className="text-2xl font-bold text-muted-foreground">
								{isAuthenticated ? 'No hay datos cargados' : 'Inicia sesión para comenzar'}
							</h2>
							<p className="max-w-md leading-relaxed text-center text-muted-foreground/80">
								{isAuthenticated 
									? 'Carga el archivo Excel desde SharePoint usando el botón de arriba.'
									: 'Necesitas iniciar sesión con tu cuenta de Microsoft para acceder a SharePoint.'
								}
							</p>
						</div>
					</div>
				)}
			</div>
		</div>
	)
}