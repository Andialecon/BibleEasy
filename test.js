// No necesitas importar nada

async function testTranslate() {
  const res = await fetch("https://libretranslate.com/translate", {
    method: "POST",
    body: JSON.stringify({
      q: "Hello world", // texto a traducir
      source: "auto",
      target: "es",
      format: "text",
      alternatives: 3,
      api_key: "" // si es instancia pública, puede dejarse vacío
    }),
    headers: { "Content-Type": "application/json" }
  });

  const data = await res.json();
  console.log(data);
}

testTranslate();
