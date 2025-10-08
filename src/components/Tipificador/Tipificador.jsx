import { useState, useEffect } from 'react'
import { tipificador } from './BASES/DB_tipificador'
import fondoP from '../../assets/images/index/fondoP.jpg'
import fondoContenedor from '../../assets/images/index/fondoContenedor.jpg'
import './styles.scss'

export default function Tipificador() {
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
	}

	const styles = {
		backgroundImage: `url(${fondoP})`,
	}

	const styles2 = {
		backgroundImage: `url(${fondoContenedor})`,
	}

	const buttonActive = e => {
		const valorBoton = e.target.value
		setIsClassAct(valorBoton)
		setHistorySelect(prev => {
			const newHistory = [...prev, valorBoton]
			return [...new Set(newHistory)]
		})
	}

	return (
		<div className="tipificador">
			<div className="px-4 mb-4 bg-white rounded-b-3xl border-b-2 border-primary">
				<h1 className="text-5xl font-bold text-center text-transparent bg-clip-text bg-gradient-to-r from-primaryDark via-primary to-primaryDark">
					Tipificador
				</h1>
				<p className="mt-1 text-lg text-center text-muted-foreground">Consulta y copia los guiones disponibles</p>
			</div>
			<div style={styles2} className="tipificador__content animate__animated animate__bounceInLeft">
				<div className="tipificador__content__buttons">
					<button
						className={isActive === 1 ? 'act' : ''}
						onClick={() => {
							resetSelect()
							addClass(1)
							dataSelect('servicio', 'HOGAR')
						}}>
						Hogar{' '}
						<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
							<path d="M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1V472c0 22.1-17.9 40-40 40H456c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1H416 392c-22.1 0-40-17.9-40-40V448 384c0-17.7-14.3-32-32-32H256c-17.7 0-32 14.3-32 32v64 24c0 22.1-17.9 40-40 40H160 128.1c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2H104c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9 .1-2.8V287.6H32c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z" />
						</svg>
					</button>
					<button
						className={isActive === 2 ? 'act' : ''}
						onClick={() => {
							resetSelect()
							addClass(2)
							dataSelect('servicio', 'MÓVIL')
						}}>
						Móvil{' '}
						<svg className="i2" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 384 512">
							<path d="M16 64C16 28.7 44.7 0 80 0H304c35.3 0 64 28.7 64 64V448c0 35.3-28.7 64-64 64H80c-35.3 0-64-28.7-64-64V64zM224 448a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zM304 64H80V384H304V64z" />
						</svg>
					</button>
				</div>
				<div className="tipificador__content__info">
					<div className="tipificador__content__info__selects">
						<div className="tipificador__content__info__selects__div">
							<p>
								Proceso Calidad{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
									<path d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113C-2.3 103.6-2.3 88.4 7 79s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zm0 160c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zM160 416c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32zM48 368a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
								</svg>
							</p>
							<select onChange={e => dataSelect('proceso_calidad', e.target.value)} name="" id="">
								<option value="">Seleccione...</option>
								{option.map((e, index) => (
									<option key={selectedItems.servicio + e + index} value={e}>
										{e}
									</option>
								))}
							</select>
						</div>
						<div className="tipificador__content__info__selects__div">
							<p>
								Motivo{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
									<path d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113C-2.3 103.6-2.3 88.4 7 79s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zm0 160c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zM160 416c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32zM48 368a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
								</svg>
							</p>
							<select onChange={e => dataSelect('motivo', e.target.value)} name="" id="">
								<option value="">Seleccione...</option>
								{option2.map((e, index) => (
									<option key={selectedItems.servicio + e + index} value={e}>
										{e}
									</option>
								))}
							</select>
						</div>
						<div className="tipificador__content__info__selects__div">
							<p>
								Submotivo{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
									<path d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113C-2.3 103.6-2.3 88.4 7 79s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zm0 160c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zM160 416c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32zM48 368a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
								</svg>
							</p>
							<select onChange={e => dataSelect('submotivo', e.target.value)} name="" id="">
								<option value="">Seleccione...</option>
								{option3.map((e, index) => (
									<option key={selectedItems.servicio + e + index} value={e}>
										{e}
									</option>
								))}
							</select>
						</div>
						<div className="tipificador__content__info__selects__div">
							<p>
								Error crítico{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
									<path d="M152.1 38.2c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 113C-2.3 103.6-2.3 88.4 7 79s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zm0 160c9.9 8.9 10.7 24 1.8 33.9l-72 80c-4.4 4.9-10.6 7.8-17.2 7.9s-12.9-2.4-17.6-7L7 273c-9.4-9.4-9.4-24.6 0-33.9s24.6-9.4 33.9 0l22.1 22.1 55.1-61.2c8.9-9.9 24-10.7 33.9-1.8zM224 96c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zm0 160c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H256c-17.7 0-32-14.3-32-32zM160 416c0-17.7 14.3-32 32-32H480c17.7 0 32 14.3 32 32s-14.3 32-32 32H192c-17.7 0-32-14.3-32-32zM48 368a48 48 0 1 1 0 96 48 48 0 1 1 0-96z" />
								</svg>
							</p>
							<div
								className="tipificador__content__info__selects__div__buttons"
								onClick={e => {
									dataSelect('item', e.target.value)
								}}>
								{option4.map((e, index) => (
									<button
										key={selectedItems.servicio + e + index}
										value={e}
										className={isClassAct === e ? 'actBtn' : historySelect.includes(e) ? 'selected' : ''}
										onClick={buttonActive}>
										{e}
									</button>
								))}
							</div>
						</div>
					</div>
					<div className="tipificador__content__info__texts">
						<div className="tipificador__content__info__texts__div">
							<span>
								Descripción{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
									<path d="M0 64C0 28.7 28.7 0 64 0H224V128c0 17.7 14.3 32 32 32H384V299.6l-94.7 94.7c-8.2 8.2-14 18.5-16.8 29.7l-15 60.1c-2.3 9.4-1.8 19 1.4 27.8H64c-35.3 0-64-28.7-64-64V64zm384 64H256V0L384 128zM549.8 235.7l14.4 14.4c15.6 15.6 15.6 40.9 0 56.6l-29.4 29.4-71-71 29.4-29.4c15.6-15.6 40.9-15.6 56.6 0zM311.9 417L441.1 287.8l71 71L382.9 487.9c-4.1 4.1-9.2 7-14.9 8.4l-60.1 15c-5.5 1.4-11.2-.2-15.2-4.2s-5.6-9.7-4.2-15.2l15-60.1c1.4-5.6 4.3-10.8 8.4-14.9z" />
								</svg>
							</span>
							<p className="or2" style={styles}>
								{selectInfo.descripcion}
							</p>
						</div>
						<div className="tipificador__content__info__texts__div">
							<span>
								Desarrollo{' '}
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
									<path d="M0 64C0 28.7 28.7 0 64 0H224V128c0 17.7 14.3 32 32 32H384V299.6l-94.7 94.7c-8.2 8.2-14 18.5-16.8 29.7l-15 60.1c-2.3 9.4-1.8 19 1.4 27.8H64c-35.3 0-64-28.7-64-64V64zm384 64H256V0L384 128zM549.8 235.7l14.4 14.4c15.6 15.6 15.6 40.9 0 56.6l-29.4 29.4-71-71 29.4-29.4c15.6-15.6 40.9-15.6 56.6 0zM311.9 417L441.1 287.8l71 71L382.9 487.9c-4.1 4.1-9.2 7-14.9 8.4l-60.1 15c-5.5 1.4-11.2-.2-15.2-4.2s-5.6-9.7-4.2-15.2l15-60.1c1.4-5.6 4.3-10.8 8.4-14.9z" />
								</svg>
							</span>
							<p style={styles}>{selectInfo.desarrollo}</p>
						</div>
					</div>
				</div>
			</div>
		</div>
	)
}
