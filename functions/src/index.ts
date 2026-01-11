import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

// Cloud Function v1: tocarTimbre
export const tocarTimbre = functions.https.onRequest(async (req, res) => {
  try {
    const destino = req.query.destino || "desconocido";
    const docRef = await admin.firestore().collection("timbrazos").add({
      destino,
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
    console.log("Timbre registrado", {destino, id: docRef.id});
    res.status(200).send({message: "Timbre registrado", id: docRef.id});
  } catch (error) {
    console.error("Error al registrar timbre", error);
    res.status(500).send({error: "Error al registrar timbre"});
  }
});
