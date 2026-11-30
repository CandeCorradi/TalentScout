import { useState } from "react";
import type { FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "@firebase/auth";
import { firebaseAuth, firebaseConfigured } from "../../firebase";

interface GoogleLoginProps {
  error?: string | null;
}

type ModoAcceso = "login" | "registro";
type Accion = "email" | "registro" | "google" | "recuperacion" | null;

function mensajeError(error: unknown): string {
  const codigo = typeof error === "object" && error !== null && "code" in error
    ? String(error.code)
    : "";

  switch (codigo) {
    case "auth/operation-not-allowed":
      return "Habilitá el proveedor Correo/contraseña en Firebase Authentication.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "El correo o la contraseña no son correctos.";
    case "auth/email-already-in-use":
      return "Ese correo ya tiene una cuenta. Iniciá sesión con ese método o con Google.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/too-many-requests":
      return "Hubo demasiados intentos. Esperá un momento y probá de nuevo.";
    case "auth/popup-closed-by-user":
      return "Se cerró la ventana de Google antes de terminar el acceso.";
    case "auth/account-exists-with-different-credential":
      return "Ese correo ya está registrado con otro método. Iniciá sesión con el método usado al crear la cuenta.";
    default:
      return error instanceof Error ? error.message : "No se pudo completar la operación.";
  }
}

export default function GoogleLogin({ error: authError }: GoogleLoginProps) {
  const [modo, setModo] = useState<ModoAcceso>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accion, setAccion] = useState<Accion>(null);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  const limpiarMensajes = () => {
    setError(null);
    setMensaje(null);
  };

  const enviarFormulario = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!firebaseAuth) return;

    limpiarMensajes();
    setAccion(modo === "login" ? "email" : "registro");
    try {
      if (modo === "login") {
        await signInWithEmailAndPassword(firebaseAuth, email.trim(), password);
      } else {
        const credencial = await createUserWithEmailAndPassword(firebaseAuth, email.trim(), password);
        await sendEmailVerification(credencial.user);
        await signOut(firebaseAuth);
        setPassword("");
        setModo("login");
        setMensaje("Te enviamos un enlace para verificar tu correo. El acceso queda disponible después de verificarlo y solo para administradores autorizados.");
      }
    } catch (err: unknown) {
      setError(mensajeError(err));
    } finally {
      setAccion(null);
    }
  };

  const iniciarConGoogle = async () => {
    if (!firebaseAuth) return;
    limpiarMensajes();
    setAccion("google");
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(firebaseAuth, provider);
    } catch (err: unknown) {
      setError(mensajeError(err));
    } finally {
      setAccion(null);
    }
  };

  const recuperarPassword = async () => {
    if (!firebaseAuth) return;
    limpiarMensajes();
    if (!email.trim()) {
      setError("Escribí tu correo y después elegí “¿Olvidaste tu contraseña?”.");
      return;
    }

    setAccion("recuperacion");
    try {
      await sendPasswordResetEmail(firebaseAuth, email.trim());
      setMensaje("Si el correo corresponde a una cuenta, recibirás instrucciones para cambiar la contraseña.");
    } catch (err: unknown) {
      const codigo = typeof err === "object" && err !== null && "code" in err ? String(err.code) : "";
      if (codigo === "auth/user-not-found") {
        setMensaje("Si el correo corresponde a una cuenta, recibirás instrucciones para cambiar la contraseña.");
      } else {
        setError(mensajeError(err));
      }
    } finally {
      setAccion(null);
    }
  };

  const ocupado = accion !== null;

  return (
    <Box sx={{ minHeight: "100vh", display: "grid", placeItems: "center", px: 2, py: 4, backgroundColor: "#fcf9f8" }}>
      <Paper elevation={0} sx={{ width: "100%", maxWidth: 440, p: { xs: 3, sm: 5 }, borderRadius: 4, border: "1px solid #efebe9" }}>
        <Box sx={{ textAlign: "center", mb: 3 }}>
          <Typography variant="h4" sx={{ fontWeight: 700, color: "#4e342e", mb: 1 }}>TalentScout 🎯</Typography>
          <Typography sx={{ color: "#8d6e63" }}>Acceso para administradores de Recursos Humanos</Typography>
        </Box>

        {mensaje && <Alert severity="success" sx={{ mb: 2 }}>{mensaje}</Alert>}
        {(error || (!mensaje && authError)) && <Alert severity="error" sx={{ mb: 2 }}>{error ?? authError}</Alert>}

        {!firebaseConfigured ? (
          <Alert severity="warning">Falta configurar Firebase en el archivo de entorno del frontend.</Alert>
        ) : (
          <>
            <Typography variant="h6" sx={{ color: "#4e342e", fontWeight: 600, mb: 2 }}>
              {modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
            </Typography>

            <Box component="form" onSubmit={(event) => void enviarFormulario(event)} sx={{ display: "grid", gap: 1.5 }}>
              <TextField
                label="Correo electrónico"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                fullWidth
              />
              <TextField
                label="Contraseña"
                type="password"
                autoComplete={modo === "login" ? "current-password" : "new-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                slotProps={{ htmlInput: { minLength: 6 } }}
                fullWidth
              />

              {modo === "login" && (
                <Button
                  type="button"
                  onClick={() => void recuperarPassword()}
                  disabled={ocupado}
                  sx={{ justifySelf: "end", color: "#ad1457", textTransform: "none", mt: -1 }}
                >
                  {accion === "recuperacion" ? "Enviando..." : "¿Olvidaste tu contraseña?"}
                </Button>
              )}

              <Button
                type="submit"
                variant="contained"
                disabled={ocupado || !email.trim() || !password}
                sx={{ backgroundColor: "#ad1457", textTransform: "none", py: 1.1, "&:hover": { backgroundColor: "#880e4f" } }}
              >
                {accion === "registro" ? "Creando cuenta..." : accion === "email" ? "Ingresando..." : modo === "login" ? "Iniciar sesión" : "Registrarse"}
              </Button>
            </Box>

            <Button
              type="button"
              onClick={() => { limpiarMensajes(); setModo((actual) => actual === "login" ? "registro" : "login"); }}
              disabled={ocupado}
              sx={{ display: "block", mx: "auto", mt: 1.5, color: "#6d4c41", textTransform: "none" }}
            >
              {modo === "login" ? "¿No tenés cuenta? Registrate" : "Ya tengo cuenta · Iniciar sesión"}
            </Button>

            <Divider sx={{ my: 2.5, color: "#8d6e63", fontSize: "0.85rem" }}>o</Divider>

            <Button
              variant="outlined"
              onClick={() => void iniciarConGoogle()}
              disabled={ocupado}
              fullWidth
              sx={{ color: "#4e342e", borderColor: "#bcaaa4", textTransform: "none", py: 1.1, "&:hover": { borderColor: "#ad1457", backgroundColor: "#fff8f6" } }}
            >
              {accion === "google" ? "Conectando con Google..." : "G · Continuar con Google"}
            </Button>

            <Typography variant="caption" sx={{ display: "block", color: "#8d6e63", textAlign: "center", mt: 2 }}>
              El acceso a los datos está limitado a administradores autorizados.
            </Typography>
          </>
        )}
      </Paper>
    </Box>
  );
}
