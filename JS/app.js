document.addEventListener("DOMContentLoaded", () => {
    // =========================================================
    // 1. ESTADO INICIAL Y DATOS SIMULADOS (LOCALSTORAGE)
    // =========================================================
    const ofertasCitas = [
        { id: 1, sede: "Callao", especialidad: "Medicina General", doctor: "Dra. Elena Paredes", horario: "Mañana - 09:00 a.m.", costo: "S/ 45.00" },
        { id: 2, sede: "Callao", especialidad: "Cardiología", doctor: "Dr. Jorge Salazar", horario: "Mañana - 11:30 a.m.", costo: "S/ 85.00" },
        { id: 3, sede: "SMP", especialidad: "Nutrición", doctor: "Lic. Valeria Rojas", horario: "Jueves - 04:00 p.m.", costo: "S/ 55.00" },
        { id: 4, sede: "SMP", especialidad: "Pediatría", doctor: "Dr. Marco Huamán", horario: "Viernes - 10:15 a.m.", costo: "S/ 70.00" },
        { id: 5, sede: "Callao", especialidad: "Nutrición", doctor: "Lic. Valeria Rojas", horario: "Sábado - 09:30 a.m.", costo: "S/ 55.00" },
        { id: 6, sede: "SMP", especialidad: "Medicina General", doctor: "Dr. Luis Chávez", horario: "Mañana - 03:00 p.m.", costo: "S/ 45.00" }
    ];

    const citasIniciales = [
        {
            id: 101,
            sede: "Callao",
            especialidad: "Medicina General",
            doctor: "Dra. Elena Paredes",
            horario: "12 Dic - 09:00 a.m.",
            costo: "S/ 45.00",
            paciente: "Carlos Mendoza (Titular)",
            estado: "pendiente"
        },
        {
            id: 102,
            sede: "SMP",
            especialidad: "Nutrición",
            doctor: "Lic. Valeria Rojas",
            horario: "20 Nov - 04:00 p.m.",
            costo: "S/ 55.00",
            paciente: "Carlos Mendoza (Titular)",
            estado: "finalizada"
        }
    ];

    if (!localStorage.getItem("conectaSalud_citas")) {
        localStorage.setItem("conectaSalud_citas", JSON.stringify(citasIniciales));
    }

    const obtenerCitasUsuario = () => JSON.parse(localStorage.getItem("conectaSalud_citas")) || [];
    const guardarCitasUsuario = (lista) => localStorage.setItem("conectaSalud_citas", JSON.stringify(lista));

    // =========================================================
    // 2. BARRA LATERAL COLAPSABLE Y CERRAR SESIÓN
    // =========================================================
    const sidebar = document.getElementById("sidebar");
    const btnToggleSidebar = document.getElementById("btnToggleSidebar");
    if (btnToggleSidebar && sidebar) {
        btnToggleSidebar.addEventListener("click", () => {
            sidebar.classList.toggle("colapsado");
        });
    }

    const btnCerrarSesion = document.getElementById("btnCerrarSesion");
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener("click", () => {
            if (confirm("¿Deseas cerrar tu sesión en Conecta Salud?")) {
                sessionStorage.removeItem("dniValidado");
                alert("Sesión cerrada correctamente.");
            }
        });
    }

    // =========================================================
    // 3. TEMA CLARO / OSCURO (BOCETO INFERIOR DERECHA)
    // =========================================================
    const btnCambiarTema = document.getElementById("btnCambiarTema");
    const temaGuardado = localStorage.getItem("conectaSalud_tema") || "claro";
    document.documentElement.setAttribute("data-tema", temaGuardado);
    if (btnCambiarTema) {
        btnCambiarTema.textContent = temaGuardado === "oscuro" ? "🌙" : "☀️";
        btnCambiarTema.addEventListener("click", () => {
            const actual = document.documentElement.getAttribute("data-tema");
            const nuevo = actual === "claro" ? "oscuro" : "claro";
            document.documentElement.setAttribute("data-tema", nuevo);
            localStorage.setItem("conectaSalud_tema", nuevo);
            btnCambiarTema.textContent = nuevo === "oscuro" ? "🌙" : "☀️";
        });
    }

    // =========================================================
    // 4. ASISTENTE VIRTUAL (CONTROL DE USUARIO POR DNI)
    // =========================================================
    const btnAbrirAsistente = document.getElementById("btnAbrirAsistente");
    const btnCerrarAsistente = document.getElementById("btnCerrarAsistente");
    const modalAsistente = document.getElementById("modalAsistente");
    const formDniAsistente = document.getElementById("formDniAsistente");
    const pasoDniAsistente = document.getElementById("pasoDniAsistente");
    const pasoChatAsistente = document.getElementById("pasoChatAsistente");
    const historialChat = document.getElementById("historialChat");
    const formChatAsistente = document.getElementById("formChatAsistente");

    if (btnAbrirAsistente && modalAsistente) {
        btnAbrirAsistente.addEventListener("click", () => {
            modalAsistente.classList.add("abierto");
            if (sessionStorage.getItem("dniValidado")) {
                pasoDniAsistente.classList.add("oculto");
                pasoChatAsistente.classList.remove("oculto");
            }
        });
    }

    if (btnCerrarAsistente && modalAsistente) {
        btnCerrarAsistente.addEventListener("click", () => {
            modalAsistente.classList.remove("abierto");
        });
    }

    if (formDniAsistente) {
        formDniAsistente.addEventListener("submit", (e) => {
            e.preventDefault();
            const dni = document.getElementById("inputDniAsistente").value.trim();
            if (/^\d{8}$/.test(dni)) {
                sessionStorage.setItem("dniValidado", dni);
                pasoDniAsistente.classList.add("oculto");
                pasoChatAsistente.classList.remove("oculto");
            }
        });
    }

    const agregarMensajeChat = (texto, tipo) => {
        if (!historialChat) return;
        const div = document.createElement("div");
        div.className = tipo === "usuario" ? "mensaje-usuario" : "mensaje-ia";
        div.textContent = texto;
        historialChat.appendChild(div);
        historialChat.scrollTop = historialChat.scrollHeight;
    };

    const responderConsultaIA = (clave) => {
        const citasPendientes = obtenerCitasUsuario().filter(c => c.estado === "pendiente");
        if (clave === "citas") {
            if (citasPendientes.length === 0) {
                agregarMensajeChat("No tienes citas pendientes registradas actualmente.", "ia");
            } else {
                const resumen = citasPendientes.map(c => `${c.especialidad} en Sede ${c.sede} (${c.horario})`).join(" | ");
                agregarMensajeChat(`Tienes ${citasPendientes.length} cita(s) pendiente(s): ${resumen}.`, "ia");
            }
        } else if (clave === "ubicacion") {
            agregarMensajeChat("Sede Callao: Av. Sáenz Peña 450. Sede SMP: Av. Habich 320. Ambas atienden desde las 7:00 a.m.", "ia");
        } else if (clave === "reprogramar") {
            agregarMensajeChat("Ve a la pestaña 'Calendario' en el menú izquierdo y haz clic en 'Reprogramar' en tu cita activa.", "ia");
        } else {
            agregarMensajeChat("Para esa consulta puntual sobre tus citas o sedes, puedes revisar la sección 'Reservar' o escribirnos en 'Soporte'.", "ia");
        }
    };

    document.querySelectorAll(".chip-pregunta").forEach(chip => {
        chip.addEventListener("click", () => {
            const pregunta = chip.textContent;
            const clave = chip.getAttribute("data-pregunta");
            agregarMensajeChat(pregunta, "usuario");
            setTimeout(() => responderConsultaIA(clave), 300);
        });
    });

    if (formChatAsistente) {
        formChatAsistente.addEventListener("submit", (e) => {
            e.preventDefault();
            const input = document.getElementById("inputMensajeChat");
            const texto = input.value.trim();
            if (!texto) return;
            agregarMensajeChat(texto, "usuario");
            input.value = "";
            const textoLower = texto.toLowerCase();
            let clave = "general";
            if (textoLower.includes("cita") || textoLower.includes("pendiente")) clave = "citas";
            else if (textoLower.includes("sede") || textoLower.includes("ubicacion") || textoLower.includes("dirección")) clave = "ubicacion";
            else if (textoLower.includes("cambiar") || textoLower.includes("reprogramar")) clave = "reprogramar";
            setTimeout(() => responderConsultaIA(clave), 350);
        });
    }

    // =========================================================
    // 5. LÓGICA DE PÁGINA: RESERVAR.HTML
    // =========================================================
    const contenedorCitasDisponibles = document.getElementById("contenedorCitasDisponibles");
    if (contenedorCitasDisponibles) {
        const filtroSede = document.getElementById("filtroSede");
        const filtroEspecialidad = document.getElementById("filtroEspecialidad");
        const filtroDoctor = document.getElementById("filtroDoctor");
        let citaSeleccionada = null;

        // Si viene desde index.html con ?sede=Callao o ?sede=SMP
        const params = new URLSearchParams(window.location.search);
        if (params.get("sede")) {
            filtroSede.value = params.get("sede");
        }

        const renderizarOfertas = () => {
            const sedeVal = filtroSede.value;
            const espVal = filtroEspecialidad.value;
            const docVal = filtroDoctor.value.toLowerCase().trim();

            const filtradas = ofertasCitas.filter(item => {
                const cumpleSede = sedeVal === "todas" || item.sede === sedeVal;
                const cumpleEsp = espVal === "todas" || item.especialidad === espVal;
                const cumpleDoc = item.doctor.toLowerCase().includes(docVal);
                return cumpleSede && cumpleEsp && cumpleDoc;
            });

            contenedorCitasDisponibles.innerHTML = "";
            if (filtradas.length === 0) {
                contenedorCitasDisponibles.innerHTML = "<p>No se encontraron horarios con esos filtros. Prueba con otra sede o especialidad.</p>";
                return;
            }

            filtradas.forEach(cita => {
                const card = document.createElement("article");
                card.className = "tarjeta-opcion-cita";
                card.innerHTML = `
                    <div>
                        <span class="badge-costo">Costo: ${cita.costo}</span>
                        <h3 style="margin-top:0.6rem;">${cita.especialidad}</h3>
                        <p><strong>Doctor(a):</strong> ${cita.doctor}</p>
                        <p><strong>Sede:</strong> ${cita.sede}</p>
                        <p><strong>Horario:</strong> ${cita.horario}</p>
                    </div>
                    <button type="button" class="btn-primario btn-seleccionar-cita" data-id="${cita.id}">Seleccionar horario</button>
                `;
                contenedorCitasDisponibles.appendChild(card);
            });

            document.querySelectorAll(".btn-seleccionar-cita").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = Number(btn.getAttribute("data-id"));
                    citaSeleccionada = ofertasCitas.find(c => c.id === id);
                    irAPaso(2);
                });
            });
        };

        const irAPaso = (paso) => {
            document.getElementById("vistaPaso1").classList.toggle("oculto", paso !== 1);
            document.getElementById("vistaPaso2").classList.toggle("oculto", paso !== 2);
            document.getElementById("vistaPaso3").classList.toggle("oculto", paso !== 3);

            document.getElementById("indicadorPaso1").classList.toggle("activo", paso >= 1);
            document.getElementById("indicadorPaso2").classList.toggle("activo", paso >= 2);
            document.getElementById("indicadorPaso3").classList.toggle("activo", paso >= 3);

            if (paso === 2 && citaSeleccionada) {
                document.getElementById("resumenSeleccion").innerHTML = `
                    <p><strong>Especialidad:</strong> ${citaSeleccionada.especialidad}</p>
                    <p><strong>Doctor(a):</strong> ${citaSeleccionada.doctor}</p>
                    <p><strong>Sede:</strong> ${citaSeleccionada.sede}</p>
                    <p><strong>Horario:</strong> ${citaSeleccionada.horario}</p>
                    <p><strong>Costo total:</strong> ${citaSeleccionada.costo}</p>
                `;
            }
        };

        filtroSede.addEventListener("change", renderizarOfertas);
        filtroEspecialidad.addEventListener("change", renderizarOfertas);
        filtroDoctor.addEventListener("input", renderizarOfertas);

        document.getElementById("btnVolverPaso1").addEventListener("click", () => irAPaso(1));

        document.getElementById("btnConfirmarReserva").addEventListener("click", () => {
            if (!citaSeleccionada) return;
            const paciente = document.getElementById("pacienteCita").value;
            const nuevaCita = {
                id: Date.now(),
                ...citaSeleccionada,
                paciente,
                estado: "pendiente"
            };
            const actuales = obtenerCitasUsuario();
            actuales.unshift(nuevaCita);
            guardarCitasUsuario(actuales);

            document.getElementById("detalleComprobante").innerHTML = `
                <p><strong>Paciente:</strong> ${nuevaCita.paciente}</p>
                <p><strong>Especialidad:</strong> ${nuevaCita.especialidad} (${nuevaCita.doctor})</p>
                <p><strong>Sede y Horario:</strong> Sede ${nuevaCita.sede} - ${nuevaCita.horario}</p>
                <p><strong>Código de operación:</strong> #CS-${String(nuevaCita.id).slice(-4)}</p>
            `;
            irAPaso(3);
        });

        document.getElementById("btnNuevaReserva").addEventListener("click", () => irAPaso(1));

        renderizarOfertas();
    }

    // =========================================================
    // 6. LÓGICA DE PÁGINA: CALENDARIO.HTML
    // =========================================================
    const listaMisCitas = document.getElementById("listaMisCitas");
    if (listaMisCitas) {
        let estadoActual = "pendiente";

        const renderizarCalendario = () => {
            const citas = obtenerCitasUsuario().filter(c => c.estado === estadoActual);
            listaMisCitas.innerHTML = "";

            if (citas.length === 0) {
                listaMisCitas.innerHTML = `<p>No tienes citas en estado <strong>${estadoActual}</strong>.</p>`;
                return;
            }

            citas.forEach(cita => {
                const item = document.createElement("div");
                item.className = "item-cita-guardada";
                item.innerHTML = `
                    <div>
                        <span class="badge-costo">${cita.estado === "pendiente" ? "⏳ Pendiente" : "✅ Finalizada"}</span>
                        <h3 style="margin-top:0.5rem;">${cita.especialidad} - ${cita.doctor}</h3>
                        <p><strong>Paciente:</strong> ${cita.paciente}</p>
                        <p><strong>Sede:</strong> ${cita.sede} | <strong>Horario:</strong> ${cita.horario} | <strong>Costo:</strong> ${cita.costo}</p>
                    </div>
                    ${cita.estado === "pendiente" ? `
                        <div style="display:flex; gap:0.5rem;">
                            <button type="button" class="btn-secundario btn-reprogramar" data-id="${cita.id}">🔄 Reprogramar</button>
                            <button type="button" class="btn-primario btn-cancelar" data-id="${cita.id}">Cancelar</button>
                        </div>
                    ` : ""}
                `;
                listaMisCitas.appendChild(item);
            });

            // Reprogramación sencilla ante imprevistos
            document.querySelectorAll(".btn-reprogramar").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = Number(btn.getAttribute("data-id"));
                    const nuevoHorario = prompt("Ingresa el nuevo día y hora deseado (Ej. Lunes - 05:00 p.m.):");
                    if (nuevoHorario && nuevoHorario.trim() !== "") {
                        const lista = obtenerCitasUsuario().map(c => c.id === id ? { ...c, horario: nuevoHorario.trim() } : c);
                        guardarCitasUsuario(lista);
                        renderizarCalendario();
                        alert("¡Horario actualizado con éxito!");
                    }
                });
            });

            document.querySelectorAll(".btn-cancelar").forEach(btn => {
                btn.addEventListener("click", () => {
                    const id = Number(btn.getAttribute("data-id"));
                    if (confirm("¿Seguro que deseas cancelar esta cita?")) {
                        const lista = obtenerCitasUsuario().filter(c => c.id !== id);
                        guardarCitasUsuario(lista);
                        renderizarCalendario();
                    }
                });
            });
        };

        document.querySelectorAll(".tab-btn").forEach(tab => {
            tab.addEventListener("click", () => {
                document.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("activo"));
                tab.classList.add("activo");
                estadoActual = tab.getAttribute("data-estado");
                renderizarCalendario();
            });
        });

        renderizarCalendario();
    }

    // =========================================================
    // 7. LÓGICA DE PÁGINA: SOPORTE.HTML
    // =========================================================
    const formSoporte = document.getElementById("formSoporte");
    if (formSoporte) {
        formSoporte.addEventListener("submit", (e) => {
            e.preventDefault();
            document.getElementById("confirmacionSoporte").classList.remove("oculto");
            formSoporte.reset();
        });
    }
});
