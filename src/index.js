import "dotenv/config";
import express from "express";
import { askOllama, askOllamaPlain } from "./ollama.js";

const app = express();
app.use(express.json());

function say(text, shouldEndSession = true) {
  return {
    version: "1.0",
    response: {
      outputSpeech: { type: "PlainText", text },
      shouldEndSession,
    },
  };
}

app.post("/alexa", async (req, res) => {
  const { request } = req.body;

  if (request.type === "LaunchRequest") {
    return res.json(say("What movie do you want?", false));
  }

  if (request.type === "IntentRequest" && request.intent.name === "FindMovieIntent") {
    const query = request.intent.slots?.query?.value;
    const reply = await askOllama(query);
    return res.json(say(reply));
  }

  if (request.type === "IntentRequest" && request.intent.name === "AskQuestionIntent") {
    const question = request.intent.slots?.question?.value;
    const reply = await askOllamaPlain(question);
    return res.json(say(reply));
  }

  return res.json(say("Sorry, I didn't get that."));
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}`));
