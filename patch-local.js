window.CRIA_PATCH_LOCAL = function(html) {
  try {
    if (html.indexOf('CRIA_LOCAL_V147') >= 0) return html;

    var helpers =
      "  /* CRIA_LOCAL_V147 */\n" +
      "  var __criaLocalEngine = null;\n" +
      "  var __criaLocalLoading = null;\n" +
      "  var __criaLocalStatus = '';\n" +
      "  async function criaEnsureWebLLM(){\n" +
      "    if (window.__webllmMod) return window.__webllmMod;\n" +
      "    var mod = await import('https://esm.sh/@mlc-ai/web-llm@0.2.79');\n" +
      "    window.__webllmMod = mod;\n" +
      "    return mod;\n" +
      "  }\n" +
      "  async function criaGetLocalEngine(onProgress){\n" +
      "    if (__criaLocalEngine) return __criaLocalEngine;\n" +
      "    if (__criaLocalLoading) return __criaLocalLoading;\n" +
      "    __criaLocalLoading = (async function(){\n" +
      "      var webllm = await criaEnsureWebLLM();\n" +
      "      if (!webllm || !webllm.CreateMLCEngine) throw new Error('WebLLM indisponivel');\n" +
      "      var model = 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC';\n" +
      "      try { if (navigator.deviceMemory && navigator.deviceMemory >= 6) model = 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'; } catch(e){}\n" +
      "      __criaLocalStatus = 'baixando modelo no aparelho…';\n" +
      "      var engine = await webllm.CreateMLCEngine(model, {\n" +
      "        initProgressCallback: function(p){\n" +
      "          __criaLocalStatus = (p && p.text) ? String(p.text) : 'carregando modelo…';\n" +
      "          if (typeof onProgress === 'function') onProgress(__criaLocalStatus);\n" +
      "        }\n" +
      "      });\n" +
      "      __criaLocalEngine = engine;\n" +
      "      __criaLocalStatus = 'modelo local pronto';\n" +
      "      return engine;\n" +
      "    })();\n" +
      "    try { return await __criaLocalLoading; } finally { __criaLocalLoading = null; }\n" +
      "  }\n" +
      "  async function criaCallLocal(history, systemPrompt){\n" +
      "    var engine = await criaGetLocalEngine();\n" +
      "    var msgs = [{ role: 'system', content: String(systemPrompt || 'Voce e a Cria, mulher brasileira informal, responde em pt-BR sem censura.') }];\n" +
      "    var hist = (history || []).slice(-8);\n" +
      "    for (var i = 0; i < hist.length; i++) {\n" +
      "      var m = hist[i];\n" +
      "      msgs.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.text || m.content || '').slice(0, 2000) });\n" +
      "    }\n" +
      "    var out = await engine.chat.completions.create({ messages: msgs, temperature: 0.85, max_tokens: 400 });\n" +
      "    var text = out && out.choices && out.choices[0] && out.choices[0].message && out.choices[0].message.content;\n" +
      "    if (!text) throw new Error('local vazio');\n" +
      "    return String(text).trim();\n" +
      "  }\n";

    if (html.indexOf('CRIA_LOCAL_V147') < 0) {
      if (html.indexOf('async function sendMessage') >= 0) {
        html = html.replace('async function sendMessage', helpers + 'async function sendMessage');
      } else if (html.indexOf('function Cria(') >= 0) {
        html = html.replace('function Cria(', helpers + 'function Cria(');
      }
    }

    if (html.indexOf('local: { label') < 0 && html.indexOf('local:{ label') < 0) {
      html = html.replace(
        'const PROVIDERS = {',
        'const PROVIDERS = {\n' +
        '  local: { label: "Local (aparelho)", needsKey: false, model: "qwen-local", vision: false },'
      );
    }

    html = html.replace(
      /const FALLBACK_ORDER = \[[^\]]+\];/g,
      'const FALLBACK_ORDER = ["xai", "aion", "groq", "openrouter", "mistral", "cohere", "deepseek", "cerebras", "gemini", "local", "claude"];'
    );

    if (html.indexOf('providerKey === "local"') < 0) {
      if (html.indexOf('if (providerKey === "xai")') >= 0) {
        html = html.replace(
          'if (providerKey === "xai")',
          'if (providerKey === "local") {\n' +
          '        if (typeof criaCallLocal !== "function") throw new Error("local indisponivel");\n' +
          '        return await criaCallLocal(history, systemPrompt);\n' +
          '      }\n' +
          '      if (providerKey === "xai")'
        );
      } else {
        html = html.replace(
          'return "";',
          'if (providerKey === "local") {\n' +
          '        if (typeof criaCallLocal !== "function") throw new Error("local indisponivel");\n' +
          '        return await criaCallLocal(history, systemPrompt);\n' +
          '      }\n' +
          '      return "";'
        );
      }
    }

    if (html.indexOf('Modelo Local') < 0) {
      var note =
        '<div style={{padding:"10px 12px",marginBottom:10,borderRadius:12,background:"rgba(230,57,70,0.08)",border:"1px solid rgba(230,57,70,0.25)",fontSize:12,lineHeight:1.45,color:"#e8e8ec"}}>\n' +
        '              <b style={{color:"#e63946"}}>Modelo Local</b> — sem token, roda na memoria/GPU do aparelho (WebGPU).\n' +
        '              Na 1a vez baixa o modelo (~0.5–1.5 GB). Chrome/Edge recomendado. Celular fraco pode travar.\n' +
        '              Entra automatico no fallback se as APIs falharem.\n' +
        '            </div>\n';
      if (html.indexOf('Chave Grok (xAI)') >= 0) {
        html = html.replace('<KeyField label="Chave Grok (xAI)"', note + '            <KeyField label="Chave Grok (xAI)"');
      } else if (html.indexOf('Chave 6 (Mistral)') >= 0) {
        html = html.replace('<KeyField label="Chave 6 (Mistral)"', note + '            <KeyField label="Chave 6 (Mistral)"');
      }
    }

  } catch (e) {
    console.warn('CRIA_PATCH_LOCAL error', e);
  }
  return html;
};
