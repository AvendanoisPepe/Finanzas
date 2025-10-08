import { useEffect, useState } from 'react'
import readXlsxFile from 'read-excel-file'
import { toast } from 'sonner'
import { RefreshCw } from 'lucide-react'
import Loader1 from '../Loaders/Loader1'
import Card from './Card'
import { Button } from '../ui/button'
import { useSearch } from '@/context/SearchProvider'
import PaginationWT from '../WebTraining/pagination/PaginationWT'
import { loadExcelData } from '../../js/LoadExcelData'

const CARDS_PER_PAGE = 18
export default function GuionesTraslados() {
	const [dataDb, setDataDb] = useState([])
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState(null)

	const { paginationValues, searchTerm } = useSearch()
	const [pagina, setPagina] = useState(1)

	const { totalPaginas, cardsActuales } =
		dataDb.length > 0
			? paginationValues({ data: dataDb, pagina, CARDS_PER_PAGE })
			: { totalPaginas: 0, cardsActuales: [] }

	const ruta = 'guionesTraslados.xlsx'
	const headers = ['TIPOLOGIA', 'TITULO', 'GUIONES']

	useEffect(() => {
		loadExcelData(ruta, headers)
			.then(({ data, error, isLoading }) => {
				setDataDb(data)
				setIsLoading(isLoading)
				setError(error)
			})
			.catch(err => {
				console.error('Error al cargar los datos:', err)
				setError(err.message)
				setIsLoading(false)
			})
	}, [])

	// Reiniciar paginación cuando cambie el término de búsqueda
	useEffect(() => {
		setPagina(1)
	}, [searchTerm])

	return (
		<div className="flex relative flex-col items-center w-full h-full">
			<div class="absolute bottom-0 left-0 right-0 top-0 bg-[radial-gradient(circle_800px_at_100%_200px,#ff8a9d,transparent)] dark:bg-[radial-gradient(circle_800px_at_100%_200px,#472c2c,transparent)]"></div>
			{/* Título principal */}
			<div className="px-4 mb-4 bg-white rounded-b-3xl border-b-2 border-primary">
				<h1 className="text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
					Guiones Traslados
				</h1>
				<p className="mt-1 text-lg text-center text-muted-foreground">Consulta y copia los guiones disponibles</p>
			</div>

			{/* Contenedor principal */}
			<div className="w-full max-w-7xl h-[calc(100vh-200px)]  overflow-y-auto custom-scroll px-4">
				{isLoading ? (
					<div className="flex justify-center items-center h-full">
						<Loader1 />
					</div>
				) : error ? (
					<div className="flex flex-col justify-center items-center h-full">
						<div className="flex flex-col items-center p-8 space-y-6 bg-gradient-to-br rounded-2xl border-2 shadow-2xl backdrop-blur-sm from-background via-card to-muted border-destructive/20 shadow-destructive/10">
							<div className="text-6xl animate-pulse">❌</div>
							<h2 className="text-2xl font-bold text-destructive">Error al cargar los datos</h2>
							<p className="max-w-md leading-relaxed text-center text-muted-foreground">{error}</p>
							<Button
								onClick={() => window.location.reload()}
								variant="destructive"
								size="lg"
								className="mt-4 bg-gradient-to-r transition-all duration-300 from-destructive to-destructive/80 hover:shadow-lg hover:scale-105">
								<RefreshCw className="mr-2 w-4 h-4" />
								REINTENTAR
							</Button>
						</div>
					</div>
				) : dataDb.length > 0 ? (
					<div className="grid grid-cols-1 gap-6 justify-items-center content-center place-items-center p-4 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 align-items-center">
						{cardsActuales.map((item, index) => (
							<Card key={index} tipologia={item.TIPOLOGIA} titulo={item.TITULO} guiones={item.GUIONES} />
						))}
					</div>
				) : (
					<div className="flex flex-col justify-center items-center h-full">
						<div className="flex flex-col items-center p-8 space-y-6 bg-gradient-to-br rounded-2xl border-2 shadow-2xl backdrop-blur-sm from-background via-card to-muted border-border/30 shadow-muted-foreground/5">
							<div className="text-6xl animate-bounce text-muted-foreground/70">📄</div>
							<h2 className="text-2xl font-bold text-muted-foreground">No se encontraron datos</h2>
							<p className="max-w-md leading-relaxed text-center text-muted-foreground/80">
								El archivo Excel está vacío o no contiene datos válidos.
							</p>
							<Button
								onClick={() => window.location.reload()}
								variant="outline"
								size="lg"
								className="mt-4 transition-all duration-300 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground hover:shadow-lg hover:scale-105">
								<RefreshCw className="mr-2 w-4 h-4" />
								RECARGAR
							</Button>
						</div>
					</div>
				)}
			</div>
			<PaginationWT pagina={pagina} totalPaginas={totalPaginas} setPagina={setPagina} />
		</div>
	)
}
