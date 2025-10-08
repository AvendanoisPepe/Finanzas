import '@styles/app.scss'
import { Routes, Route } from 'react-router-dom'
import imgCtrlAccesss from './assets/images/index/sessionBackground.jpg'
import dataNavbar from '@/data/dataNavbar.json'
import Bienvenida from './components/Bienvenida/Bienvenida'
import Corrector from './components/Corrector/Corrector'
import GlobalContext from './context/GlobalContext'
import CheckListBase from './components/Checklist/CheckListBase'
import { useContext, useEffect } from 'react'
import IconsTest from './components/WebTraining/IconsTest.jsx'
import BasesNoti from './components/Test/BasesNoti.jsx'
import Navbar from './components/WebTraining/navbar/Navbar.jsx'

import AppsWeb from './components/AppsWeb/AppsWeb'
import Llamadas from './components/Biblioteca/Biblioteca'
import TipificadorModern from './components/Tipificador/TipificadorModern'
import Contramarea from './components/Contramarea/Contramarea'
import GuionesWhatsApp from './components/Guiones/WhatsApp'
import Gana from './components/Ganna/ganna'
import GuionesTraslados from './components/Guiones/Traslados'
import Mecanografia from './components/mecanografia/Mecanografia'
import MasterType from './components/mecanografia/MasterType'
import Testeos from './components/Test/Testeos'
import ViewJuegos from './components/mecanografia/ViewJuegos'
import CalculadoraDescuentos from './components/Calculadoras/CalDescuentos/calDescuentos'

const App = () => {
	const { showApp } = useContext(GlobalContext)

	function slugify(text) {
		return text
			.toString()
			.normalize('NFD') // Para eliminar acentos
			.replace(/[\u0300-\u036f]/g, '') // Elimina los diacríticos (tildes)
			.toLowerCase()
			.replace(/\s+/g, '_') // Reemplaza espacios por guion bajo
			.replace(/[^\w\-]+/g, '') // Elimina caracteres especiales
			.replace(/\-\-+/g, '_') // Reemplaza múltiples guiones bajos por uno
			.replace(/^_+/, '') // Elimina guiones bajos al inicio
			.replace(/_+$/, '') // Elimina guiones bajos al final
	}

	useEffect(() => {
		document.body.addEventListener('keydown', e => {
			if (e.key == 'Escape') {
				showApp(false)
			}
		})

		const sessionRec = document.querySelector('.sessionRec')

		if (sessionRec) {
			if (sessionStorage.getItem('session') != 'true') {
				const sessionRec = document.querySelector('.sessionRec')
				sessionRec.style.backgroundImage = `url(${imgCtrlAccesss})`
				sessionRec.style.backgroundSize = 'cover'
				sessionRec.style.backgroundRepeat = 'no-repeat'
				sessionRec.style.backgroundPosition = 'center'
			}
		}
	})

	return (
		<div className="flex relative flex-col-reverse bg-center bg-cover h-dvh">
			<section className="w-[calc(100%-32px)] h-full rounded-xl border-2 border-red-500 shadow-xl shadow-foreground/50 mx-auto my-4 overflow-x-hidden overflow-y-auto  bg-center  relative bg-background bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:6rem_4rem]">
				<Routes>
					{dataNavbar.SEGMENTS.map((segment, i) => {
						return <Route key={i} path={'/' + slugify(segment.segment)} element={<Bienvenida />} />
					})}
					<Route path="/" element={<Bienvenida />} />
					<Route path="/checklist" element={<CheckListBase checklist="ejemploA" />} />
					<Route path="/checklist/ejemploA" element={<CheckListBase checklist="ejemploA" />} />
					<Route path="/corrector" element={<Corrector />} />
					<Route path="/iconTest" element={<IconsTest />} />
					<Route path="/testbases" element={<BasesNoti />} />
					<Route path="/guionesWhatsapp" element={<GuionesWhatsApp />} />
					<Route path="/guionesTraslados" element={<GuionesTraslados />} />
					<Route path="/whatsApp" element={<GuionesWhatsApp />} />
					<Route path="/appsweb" element={<AppsWeb />} />
					<Route path="/llamadas" element={<Llamadas />} />
					<Route path="/tipificador" element={<TipificadorModern />} />
					<Route path="/contramarea" element={<Contramarea />} />
					<Route path="/gana" element={<Gana />} />
					<Route path="/juegos/typesentence" element={<Mecanografia />} />
					<Route path="/juegos/masterType" element={<MasterType />} />
					<Route path="/testeos" element={<Testeos />} />
					<Route path="/juegos" element={<ViewJuegos />} />
					<Route path="/calculadoras/descuentos" element={<CalculadoraDescuentos />} />
				</Routes>
			</section>
			<Navbar />
		</div>
	)
}

export default App
