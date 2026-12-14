// A small JSON Schema checker for the keywords the Agent Plugins manifest schema uses, so a test can validate
// distribution/chatgpt/plugin.json against a local copy of it, offline. It is not a general validator: a keyword it does not
// know makes it throw, so a schema change cannot pass unnoticed.
const KNOWN = new Set(["$schema", "$id", "title", "description", "type", "properties", "required", "additionalProperties", "items", "const", "minLength", "maxLength", "pattern"]);

const typeOf = (v) => (v === null ? "null" : Array.isArray(v) ? "array" : typeof v);

/** Returns the list of problems, each "path: what". An empty list means the value satisfies the schema. */
export function validate(value, schema, path = "$") {
  for (const k of Object.keys(schema)) if (!KNOWN.has(k)) throw new Error(`schema keyword not supported by this checker: ${k}`);
  const out = [];
  const say = (m) => out.push(`${path}: ${m}`);
  if ("const" in schema && value !== schema.const) say(`must be ${JSON.stringify(schema.const)}`);
  if (schema.type && typeOf(value) !== schema.type) {
    say(`must be ${schema.type}, is ${typeOf(value)}`);
    return out;
  }
  if (typeof value === "string") {
    if (schema.minLength !== undefined && value.length < schema.minLength) say(`shorter than ${schema.minLength}`);
    if (schema.maxLength !== undefined && value.length > schema.maxLength) say(`longer than ${schema.maxLength}`);
    if (schema.pattern && !new RegExp(schema.pattern, "u").test(value)) say(`does not match ${schema.pattern}`);
  }
  if (Array.isArray(value) && schema.items) value.forEach((v, i) => out.push(...validate(v, schema.items, `${path}[${i}]`)));
  if (typeOf(value) === "object") {
    for (const k of schema.required ?? []) if (!(k in value)) say(`${k} is required`);
    for (const [k, v] of Object.entries(value)) {
      const sub = schema.properties?.[k];
      if (sub) out.push(...validate(v, sub, `${path}.${k}`));
      else if (schema.additionalProperties === false) say(`${k} is not allowed`);
      else if (schema.additionalProperties && typeof schema.additionalProperties === "object") out.push(...validate(v, schema.additionalProperties, `${path}.${k}`));
    }
  }
  return out;
}
