import { Link, Navigate, Outlet, Route, Routes, useLocation } from "react-router";
import { VentanaConfirmar } from "./confirmar";
import { Estructura } from "./Estructura";
import { Articulos } from "./paginas/Articulos";
import { EditarArticulo } from "./paginas/EditarArticulo";
import { Autores } from "./paginas/Autores";
import { Clasificacion } from "./paginas/Clasificacion";
import { Cuenta } from "./paginas/Cuenta";
import { EditarAutor } from "./paginas/EditarAutor";
import { Ingreso } from "./paginas/Ingreso";
import { Recuperar } from "./paginas/Recuperar";
import { Restablecer } from "./paginas/Restablecer";
import { Revision } from "./paginas/Revision";
import { RevisionLista } from "./paginas/RevisionLista";
import { Respaldos } from "./paginas/Respaldos";
import { Sitio } from "./paginas/Sitio";
import { NuevoArticulo } from "./paginas/NuevoArticulo";
import { Usuarios } from "./paginas/Usuarios";
import { tienePermiso, type Permiso } from "@evaristo/compartido/permisos";
import { useSesion } from "./sesion";

// Todo lo que está adentro necesita una sesión; si no la hay, se va a la pantalla de ingreso y se vuelve acá después.
function RutaProtegida() {
  const { usuario } = useSesion();
  const ubicacion = useLocation();
  if (usuario === undefined) return <p className="cargando" role="status">Cargando…</p>;
  if (usuario === null) return <Navigate to="/ingresar" replace state={{ desde: ubicacion.pathname + ubicacion.search }} />;
  // Con la contraseña provisoria que puso el administrador solo se puede estar en "Mi cuenta", eligiendo una propia.
  if (usuario.debeCambiarClave && ubicacion.pathname !== "/cuenta") return <Navigate to="/cuenta" replace />;
  return <Outlet />;
}

/** Pantallas que pide un permiso: quien no lo tiene vuelve a los artículos (la API lo vuelve a comprobar en cada pedido). */
function ConPermiso({ permiso }: { permiso: Permiso }) {
  const { usuario } = useSesion();
  if (!usuario || !tienePermiso(usuario.rol, permiso)) return <Navigate to="/" replace />;
  return <Outlet />;
}

function NoEncontrada() {
  return (
    <section className="pantalla">
      <h1>No encontramos esa pantalla</h1>
      <p>
        <Link to="/">Volver a los artículos</Link>
      </p>
    </section>
  );
}

export function App() {
  return (
    <>
      <Routes>
        <Route path="/ingresar" element={<Ingreso />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route path="/restablecer" element={<Restablecer />} />
        <Route element={<RutaProtegida />}>
          <Route element={<Estructura />}>
            <Route index element={<Articulos />} />
            <Route path="articulos/nuevo" element={<NuevoArticulo />} />
            <Route path="articulos/:id" element={<EditarArticulo />} />
            <Route path="cuenta" element={<Cuenta />} />
            <Route path="autores/:id" element={<EditarAutor />} />
            <Route element={<ConPermiso permiso="autores.editar.ajenos" />}>
              <Route path="autores" element={<Autores />} />
            </Route>
            <Route element={<ConPermiso permiso="revision.usar" />}>
              <Route path="revision" element={<Revision />} />
              <Route path="revision/articulos" element={<RevisionLista />} />
            </Route>
            <Route element={<ConPermiso permiso="clasificacion.gestionar" />}>
              <Route path="clasificacion" element={<Clasificacion />} />
            </Route>
            <Route element={<ConPermiso permiso="sitio.configurar" />}>
              <Route path="sitio" element={<Sitio />} />
            </Route>
            <Route element={<ConPermiso permiso="respaldos.descargar" />}>
              <Route path="respaldos" element={<Respaldos />} />
            </Route>
            <Route element={<ConPermiso permiso="usuarios.gestionar" />}>
              <Route path="usuarios" element={<Usuarios />} />
            </Route>
            <Route path="*" element={<NoEncontrada />} />
          </Route>
        </Route>
      </Routes>
      {/* Después de las pantallas: así queda arriba de cualquier otra ventana abierta. */}
      <VentanaConfirmar />
    </>
  );
}
