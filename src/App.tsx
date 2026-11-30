import { useEffect, useState } from "react";
import { onAuthStateChanged, signOut } from "@firebase/auth";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import { API_BASE_URL, apiFetch } from "./api";
import { firebaseAuth } from "./firebase";
import GoogleLogin from "./Components/Auth/GoogleLogin";

import CandidatoProvider from "./Components/Candidato/CandidatoProvider";
import CandidatosList from "./Components/Candidato/CandidatosList";

import DepartamentoProvider from "./Components/Departamento/DepartamentoProvider";
import DepartamentosList from "./Components/Departamento/DepartamentosList";

import EntrevistaProvider from "./Components/Entrevista/EntrevistaProvider";
import EntrevistasList from "./Components/Entrevista/EntrevistasList";

import PostulacionProvider from "./Components/Postulacion/PostulacionProvider";
import PostulacionesList from "./Components/Postulacion/PostulacionesList";

import PuestoProvider from "./Components/Puesto/PuestoProvider";
import PuestosList from "./Components/Puesto/PuestosList";

import "./App.css";

interface AuthUser {
  email: string;
  nombre: string;
}

function App() {
  const [usuario, setUsuario] = useState<AuthUser | null>(null);
  const [comprobandoSesion, setComprobandoSesion] = useState(true);
  const [errorAcceso, setErrorAcceso] = useState<string | null>(null);
  const [modoOscuro, setModoOscuro] = useState(() => localStorage.getItem("talentscout-theme") === "dark");
  const [busquedaGlobal, setBusquedaGlobal] = useState("");

  useEffect(() => {
    localStorage.setItem("talentscout-theme", modoOscuro ? "dark" : "light");
  }, [modoOscuro]);

  useEffect(() => {
    const auth = firebaseAuth;
    if (!auth) {
      setComprobandoSesion(false);
      return;
    }

    let activo = true;
    return onAuthStateChanged(auth, async (usuarioFirebase) => {
      if (!usuarioFirebase) {
        setUsuario(null);
        setComprobandoSesion(false);
        return;
      }

      setComprobandoSesion(true);
      if (!usuarioFirebase.emailVerified) {
        setUsuario(null);
        setErrorAcceso("Verificá tu correo electrónico antes de iniciar sesión.");
        setComprobandoSesion(false);
        return;
      }

      try {
        const respuesta = await apiFetch(`${API_BASE_URL}/auth/me`);
        const detalle = await respuesta.json().catch(() => null);
        if (!respuesta.ok) throw new Error(detalle?.mensaje ?? "No se pudo validar el acceso a TalentScout.");
        if (activo) {
          setUsuario(detalle as AuthUser);
          setErrorAcceso(null);
        }
      } catch (err: unknown) {
        if (activo) {
          setUsuario(null);
          setErrorAcceso(err instanceof Error ? err.message : "No se pudo validar el acceso.");
        }
        await signOut(auth);
      } finally {
        if (activo) setComprobandoSesion(false);
      }
    });
  }, []);

  const cerrarSesion = async () => {
    if (firebaseAuth) await signOut(firebaseAuth);
    setErrorAcceso(null);
  };

  if (comprobandoSesion) {
    return <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", backgroundColor: "#fcf9f8" }}><CircularProgress sx={{ color: "#ad1457" }} /></Box>;
  }

  if (!usuario) return <GoogleLogin error={errorAcceso} />;

  return (
    <Box className={modoOscuro ? "app-dark-mode" : ""} sx={{ backgroundColor: "#fcf9f8", minHeight: "100vh", py: 4 }}>
      <CandidatoProvider>
      <PuestoProvider>
      <Container maxWidth="lg">
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 2, mb: 2, flexWrap: "wrap" }}>
          <Typography variant="body2" sx={{ color: "#6d4c41" }}>{usuario.nombre} · {usuario.email}</Typography>
          <IconButton
            onClick={() => setModoOscuro((actual) => !actual)}
            aria-label={modoOscuro ? "Activar modo claro" : "Activar modo nocturno"}
            title={modoOscuro ? "Activar modo claro" : "Activar modo nocturno"}
            sx={{ fontSize: 22 }}
          >
            {modoOscuro ? "☀️" : "🌙"}
          </IconButton>
          <Button onClick={() => void cerrarSesion()} variant="outlined" sx={{ color: "#ad1457", borderColor: "#ad1457", textTransform: "none" }}>Cerrar sesión</Button>
        </Box>
        {/* Título Principal de la App */}
        <Box sx={{ mb: 2, textAlign: "center" }}>
          <Typography variant="h3" sx={{ fontWeight: 700, color: "#4e342e" }}>
            TalentScout 🎯
          </Typography>
          <Typography variant="subtitle1" sx={{ color: "#8d6e63" }}>
            Sistema de Gestión de Recursos Humanos y Reclutamiento
          </Typography>
        </Box>

        <Box sx={{ display: "flex", justifyContent: "center", mb: 4, px: 2 }}>
          <TextField
            value={busquedaGlobal}
            onChange={(event) => setBusquedaGlobal(event.target.value)}
            placeholder="Buscar en todo TalentScout"
            aria-label="Buscar en todo TalentScout"
            size="small"
            fullWidth
            sx={{ maxWidth: 500, backgroundColor: "#ffffff", borderRadius: 1 }}
          />
        </Box>

        {/* Sección de Candidatos */}
        <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 4, backgroundColor: "#ffffff", border: "1px solid #efebe9" }}>
          <CandidatosList busqueda={busquedaGlobal} />
        </Paper>

        {/* Sección de Departamentos */}
        <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 4, backgroundColor: "#ffffff", border: "1px solid #efebe9" }}>
          <DepartamentoProvider>
            <DepartamentosList busqueda={busquedaGlobal} />
          </DepartamentoProvider>
        </Paper>

        {/* Sección de Puestos */}
        <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 4, backgroundColor: "#ffffff", border: "1px solid #efebe9" }}>
          <PuestosList busqueda={busquedaGlobal} />
        </Paper>

        <PostulacionProvider>
          {/* Sección de Postulaciones */}
          <Paper elevation={0} sx={{ p: 2, mb: 4, borderRadius: 4, backgroundColor: "#ffffff", border: "1px solid #efebe9" }}>
            <PostulacionesList busqueda={busquedaGlobal} />
          </Paper>

          {/* Sección de Entrevistas */}
          <Paper elevation={0} sx={{ p: 2, borderRadius: 4, backgroundColor: "#ffffff", border: "1px solid #efebe9" }}>
            <EntrevistaProvider>
              <EntrevistasList busqueda={busquedaGlobal} />
            </EntrevistaProvider>
          </Paper>
        </PostulacionProvider>

      </Container>
      </PuestoProvider>
      </CandidatoProvider>
    </Box>
  );
}

export default App;
