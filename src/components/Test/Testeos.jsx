// import { useSearch } from '@/context/SearchProvider'
// import { useState } from 'react'
// import PaginationWT from '../WebTraining/pagination/PaginationWT'
// import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

import Fuse from 'fuse.js' // npm: fuse.js
import * as XLSX from 'xlsx'
import { useState, useEffect, useRef } from 'react'

import {
	Dialog,
	DialogTrigger,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogDescription,
	DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'

// const Testeos = () => {
// 	const data = [
// 	{ id: 1, titulo: 'Cancelacion de tarjeta', descripcion: 'Descripción de la card 1' },
// 	{ id: 2, titulo: 'Cancelacion de Cuenta', descripcion: 'Descripción de la card 2' },
// 	{ id: 3, titulo: 'Cancelación de Suscripción', descripcion: 'Descripción de la card 3' },
// 	{ id: 4, titulo: 'Card 4', descripcion: 'Descripción de la card 4' },
// 	{ id: 5, titulo: 'Card 5', descripcion: 'Descripción de la card 5' },
// 	{ id: 6, titulo: 'Card 6', descripcion: 'Xiomara' },
// 	{ id: 7, titulo: 'Card 7', descripcion: 'Descripción de la card 7' },
// 	{ id: 8, titulo: 'Card 8', descripcion: 'Descripción de la card 8' },
// 	{ id: 9, titulo: 'Card 9', descripcion: 'Cancelacion de la card 9' },
// 	{ id: 10, titulo: 'Card 10', descripcion: 'zapato' },
// ]

// const CARDS_PER_PAGE = 2
// 	const { paginationValues } = useSearch()
// 	const [pagina, setPagina] = useState(1)
// 	const { totalPaginas, cardsActuales } = paginationValues({ data, pagina, CARDS_PER_PAGE })

// 	return (
// 		// <div className="flex flex-col gap-4 justify-center items-center h-full">
// 		// 	<div className="flex flex-wrap gap-4">
// 		// 		{cardsActuales.map(card => (
// 		// 			<Card key={card.id} className="p-4 w-64 rounded-md border border-gray-300">
// 		// 				<CardTitle>{card.titulo}</CardTitle>
// 		// 				<CardDescription>{card.descripcion}</CardDescription>
// 		// 			</Card>
// 		// 		))}
// 		// 	</div>
// 		// 	<PaginationWT pagina={pagina} totalPaginas={totalPaginas} setPagina={setPagina} />
// 		// </div>
// 	)
// }

export default function Testeos() {
	const INDEX_URL = './BASES_ClaroSwat/index.json'

	const [loading, setLoading] = useState(false)
	const [progress, setProgress] = useState('esperando')
	const [docsCount, setDocsCount] = useState(0)
	const [docs, setDocs] = useState([])
	const [results, setResults] = useState([])
	const [query, setQuery] = useState('')
	const [displayCols, setDisplayCols] = useState([])
	const [headerDetected, setHeaderDetected] = useState(false)

	const [openDialog, setOpenDialog] = useState(false)
	const [dialogContent, setDialogContent] = useState({ title: '', body: '' })

	const fuseRef = useRef(null)

	function escapeRegExp(s) {
		return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
	}

	async function loadAndIndex() {
		setLoading(true)
		setProgress('Cargando index.json...')
		setDocs([])
		setResults([])
		setDocsCount(0)
		setDisplayCols([])
		setHeaderDetected(false)
		fuseRef.current = null
		try {
			const r = await fetch(INDEX_URL, { cache: 'no-store' })
			if (!r.ok) throw new Error('No se pudo obtener index.json: ' + r.status)
			const index = await r.json()
			setProgress(`Encontrados ${index.length} archivos. Descargando...`)
			const accumulator = []
			let processed = 0
			const concurrency = 3
			const queue = [...index]
			async function worker() {
				while (queue.length) {
					const file = queue.shift()
					try {
						await fetchAndParseFile(file, accumulator)
					} catch (e) {
						console.warn('parse error', file, e)
					}
					processed++
					setProgress(`Procesados ${processed}/${index.length} archivos...`)
				}
			}
			await Promise.all(new Array(concurrency).fill(0).map(() => worker()))
			setDocs(accumulator)
			setDocsCount(accumulator.length)
			const fuseOptions = buildFuseOptions(accumulator)
			fuseRef.current = new Fuse(accumulator, fuseOptions)
			setProgress(`Indexado listo: ${accumulator.length} filas.`)
		} catch (err) {
			console.error(err)
			setProgress('Error: ' + err.message)
		} finally {
			setLoading(false)
		}
	}
	function buildFuseOptions(accumulator) {
		const firstWithCols = accumulator.find(d => d.columns && typeof d.columns === 'object')
		if (firstWithCols) {
			const colNames = Object.keys(firstWithCols.columns)
			setHeaderDetected(true)
			setDisplayCols(colNames.slice(0, 6))
			const keys = colNames.map((c, idx) => ({ name: `columns.${c}`, weight: Math.max(0.1, 1 - idx * 0.12) }))
			return { keys, includeScore: true, threshold: 0.45, ignoreLocation: true, minMatchCharLength: 2 }
		}
		setHeaderDetected(false)
		setDisplayCols([])
		return { keys: ['text'], includeScore: true, threshold: 0.45, ignoreLocation: true, minMatchCharLength: 2 }
	}

	async function fetchAndParseFile(file, accumulator) {
		const url = '/' + file.relativePath.replace(/^\/+/, '')
		const ext = (file.name.split('.').pop() || '').toLowerCase()
		if (ext === 'csv') {
			const txt = await (await fetch(url)).text()
			parseCSVInline(file.name, txt, accumulator)
			return
		}
		if (['xlsx', 'xls', 'xlsm'].includes(ext)) {
			const ab = await (await fetch(url)).arrayBuffer()
			const wb = XLSX.read(ab, { type: 'array' })
			for (const sheetName of wb.SheetNames) {
				const sheet = wb.Sheets[sheetName]
				const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false })
				let header = null
				if (rows.length > 0) {
					const first = rows[0]
					const textCells = first.filter(c => c !== null && c !== undefined && String(c).trim() !== '')
					const numericCount = textCells.filter(c => !isNaN(Number(String(c).replace(/[,.]/g, '')))).length
					if (textCells.length > 0 && numericCount / Math.max(1, textCells.length) < 0.3)
						header = first.map(h => (h === null || h === undefined ? '' : String(h).trim()))
				}
				const startIdx = header ? 1 : 0
				for (let r = startIdx; r < rows.length; r++) {
					const row = rows[r] || []
					let columnsObj = null
					if (header) {
						columnsObj = {}
						for (let c = 0; c < header.length; c++) {
							const key = header[c] || `col${c}`
							columnsObj[key] = row[c] === undefined || row[c] === null ? '' : String(row[c])
						}
					}
					const text = row
						.map(c => (c === undefined || c === null ? '' : String(c)))
						.join(' | ')
						.trim()
					if (!text) continue
					accumulator.push({
						id: `${file.name}::${sheetName}::${r}`,
						file: file.name,
						sheet: sheetName,
						rowIdx: r,
						text,
						columns: columnsObj,
						raw: row,
					})
				}
			}
			return
		}
	}

	function parseCSVInline(name, csvText, accumulator) {
		const lines = csvText.split(/\r?\n/)

		let header = null
		if (lines.length > 0) {
			const first = lines[0].split(',')
			const numericCount = first.filter(c => !isNaN(Number(String(c).replace(/[,.]/g, '')))).length
			if (first.length > 0 && numericCount / Math.max(1, first.length) < 0.3) header = first.map(h => String(h).trim())
		}
		for (let i = header ? 1 : 0; i < lines.length; i++) {
			const line = lines[i].trim()
			if (!line) continue
			const cols = line.split(',')
			let columnsObj = null
			if (header) {
				columnsObj = {}
				for (let c = 0; c < header.length; c++) {
					columnsObj[header[c] || `col${c}`] = cols[c] === undefined ? '' : cols[c]
				}
			}
			const text = cols.join(' | ')
			accumulator.push({
				id: `${name}::csv::${i}`,
				file: name,
				sheet: 'csv',
				rowIdx: i,
				text,
				columns: columnsObj,
				raw: cols,
			})
		}
	}

	function isLikelyLink(str) {
		if (!str) return false
		const s = String(str).trim()
		// heurística simple: empieza con http or www or contiene '@'?? we only want http/https/www
		return /^(https?:\/\/)/i.test(s) || /^www\./i.test(s) || /\.(com|net|org|io|es|co)(\/|$)/i.test(s)
	}

	// Ejecutar búsqueda — filtrando por similarity >= 50
	function doSearch() {
		if (!query) {
			setResults([])
			return
		}
		if (!fuseRef.current) {
			setProgress("No hay índice. Pulsa 'Cargar índice desde server'.")
			return
		}
		const raw = fuseRef.current.search(query, { limit: 200 })
		const mapped = raw
			.map(r => {
				const score = typeof r.score === 'number' ? r.score : null
				const similarity = score === null ? null : Math.round((1 - score) * 100)
				return { score, similarity, item: r.item }
			})
			.filter(x => x.similarity !== null && x.similarity >= 50) // filtrado 50%-100%

		setResults(mapped)
	}

	useEffect(() => {
		const onKey = e => {
			if (e.key === 'Enter') doSearch()
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	}, [query])

	function openRowDialog(item) {
		const title = `${item.file} — ${item.sheet} — fila ${item.rowIdx}`
		let body = ''
		if (item.columns) {
			body = Object.entries(item.columns)
				.map(([k, v]) => `${k}: ${v}`)
				.join('')
		} else {
			body = item.raw && Array.isArray(item.raw) ? item.raw.join('') : item.text
		}
		setDialogContent({ title, body })
		setOpenDialog(true)
	}

	function highlightText(text, q) {
		if (!q) return text
		try {
			const parts = text.split(new RegExp(`(${escapeRegExp(q)})`, 'ig'))
			return parts.map((p, i) =>
				p.toLowerCase() === q.toLowerCase() ? (
					<mark key={i} style={{ background: '#fff2a8', padding: '0 2px' }}>
						{p}
					</mark>
				) : (
					<span key={i}>{p}</span>
				)
			)
		} catch {
			return text
		}
	}

	return (
		<div style={{ maxWidth: 1100, margin: '20px auto', padding: 16, fontFamily: 'Inter, system-ui, Arial' }}>
			<h2 style={{ margin: 0, marginBottom: 12 }}>Buscador local de Excels (links como botón, filtro mayor a 50%)</h2>

			<div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
				<Button onClick={loadAndIndex} disabled={loading}>
					{loading ? 'Cargando...' : 'Cargar índice desde server'}
				</Button>
				<input
					placeholder="Escribe una consulta (nombre, dirección, palabra clave...)"
					value={query}
					onChange={e => setQuery(e.target.value)}
					style={{ flex: 1, padding: 10, borderRadius: 8, border: '1px solid #d1d7e0' }}
				/>
				<Button variant="secondary" onClick={doSearch}>
					Buscar
				</Button>
			</div>
			<div style={{ marginBottom: 12, color: '#374151' }}>
				<strong>Estado:</strong> {progress} · <strong>Filas:</strong> {docsCount} · <strong>Header:</strong>{' '}
				{headerDetected ? 'detectado' : 'no detectado'}
			</div>

			<div>
				{results.length === 0 ? (
					<div style={{ padding: 12, background: '#fff', borderRadius: 8, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
						No hay resultados con similitud ≥ 50%. Intenta otra búsqueda o carga el índice.
					</div>
				) : (
					<div style={{ display: 'grid', gap: 10 }}>
						{results.map((r, idx) => {
							const item = r.item
							return (
								<div
									key={`${item.id}-${idx}`}
									style={{
										background: '#fff',
										padding: 12,
										borderRadius: 8,
										boxShadow: '0 1px 6px rgba(10,10,30,0.06)',
									}}>
									<div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
										<div style={{ flex: 1, minWidth: 0 }}>
											<div style={{ fontSize: 13, color: '#111827', marginBottom: 8 }}>
												<strong>{item.file}</strong> — hoja: <em>{item.sheet}</em> — fila: {item.rowIdx}
												{typeof r.score === 'number' && (
													<span style={{ marginLeft: 8, color: '#6b7280' }}>score: {r.score.toFixed(4)}</span>
												)}
												{r.similarity !== null && (
													<span style={{ marginLeft: 8, color: '#059669' }}>{r.similarity}% parecido</span>
												)}
											</div>

											{/* Contenedor con max-height y scroll para evitar overflow */}
											<div
												style={{
													maxHeight: 140,
													overflow: 'auto',
													padding: 8,
													borderRadius: 6,
													background: '#fafafa',
													border: '1px solid #f1f5f9',
												}}>
												{item.columns ? (
													<div
														style={{
															display: 'grid',
															gridTemplateColumns: `repeat(auto-fit,minmax(160px,1fr))`,
															gap: 8,
														}}>
														{Object.keys(item.columns)
															.slice(0, 6)
															.map(col => {
																const val = item.columns[col] || ''
																const lc = col.toLowerCase()
																const isLinkCol = /link|url|website|sitio|enlace/i.test(lc)
																if (isLinkCol && isLikelyLink(val)) {
																	// mostrar botón compacto
																	let href = String(val).trim()
																	if (!/^https?:\/\//i.test(href)) href = 'https://' + href
																	return (
																		<div
																			key={col}
																			style={{
																				display: 'flex',
																				flexDirection: 'column',
																				gap: 6,
																				padding: 8,
																				borderRadius: 6,
																				background: '#fff',
																				border: '1px solid #eef2ff',
																			}}>
																			<div style={{ fontSize: 11, color: '#6b7280' }}>{col}</div>
																			<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
																				<Button
																					onClick={() => window.open(href, '_blank')}
																					style={{ whiteSpace: 'nowrap' }}>
																					Abrir link
																				</Button>
																				<button
																					onClick={() => navigator.clipboard?.writeText(href)}
																					style={{
																						fontSize: 12,
																						color: '#3b82f6',
																						background: 'none',
																						border: 'none',
																						cursor: 'pointer',
																					}}>
																					Copiar
																				</button>
																			</div>
																		</div>
																	)
																}

																return (
																	<div
																		key={col}
																		style={{
																			background: '#fff',
																			padding: 8,
																			borderRadius: 6,
																			border: '1px solid #eef2ff',
																		}}>
																		<div style={{ fontSize: 11, color: '#6b7280' }}>{col}</div>
																		<div style={{ fontSize: 14, marginTop: 6 }}>
																			{highlightText(String(val || ''), query)}
																		</div>
																	</div>
																)
															})}
													</div>
												) : (
													<div style={{ fontSize: 14 }}>{highlightText(item.text, query)}</div>
												)}
											</div>
										</div>

										<div
											style={{ width: 140, display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'flex-end' }}>
											<Button variant="ghost" onClick={() => openRowDialog(item)}>
												Ver fila completa
											</Button>
											<a
												style={{ fontSize: 12, color: '#3b82f6' }}
												href={`#`}
												onClick={e => {
													e.preventDefault()
													navigator.clipboard?.writeText(item.text)
												}}>
												Copiar texto
											</a>
										</div>
									</div>
								</div>
							)
						})}
					</div>
				)}
			</div>

			<Dialog open={openDialog} onOpenChange={setOpenDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>{dialogContent.title}</DialogTitle>
						<DialogDescription>Fuente y contenido completo de la fila.</DialogDescription>
					</DialogHeader>

					<div
						style={{
							marginTop: 8,
							whiteSpace: 'pre-wrap',
							maxHeight: '60vh',
							overflow: 'auto',
							padding: 8,
							border: '1px solid #e6e9ef',
							borderRadius: 6,
							background: '#fff',
						}}>
						{dialogContent.body}
					</div>

					<DialogFooter style={{ marginTop: 12 }}>
						<Button onClick={() => setOpenDialog(false)}>Cerrar</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}

// export default Testeos
