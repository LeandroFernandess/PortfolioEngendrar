/**
 * @file api/lib/http.js
 * @summary Shared HTTP and JSON-body helpers for the serverless handlers.
 */

const MAX_BODY_BYTES = 16 * 1024;

/**
 * Sends a standardized JSON response.
 * @param {import('http').ServerResponse} res The HTTP response object.
 * @param {number} statusCode HTTP status code.
 * @param {object} body Response body.
 * @returns {void}
 */
function json(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(body));
}

/**
 * Reads the request body, supporting both pre-parsed objects and raw streams.
 * @param {import('http').IncomingMessage} req HTTP request.
 * @returns {Promise<object>} Body as an object.
 */
async function readJsonBody(req) {
  const declaredLength = req.headers?.["content-length"];
  if (
    typeof declaredLength === "string" &&
    /^\d+$/.test(declaredLength) &&
    Number(declaredLength) > MAX_BODY_BYTES
  ) {
    throw Object.assign(new Error("Request body too large"), {
      code: "BODY_TOO_LARGE",
    });
  }

  let parsedBody;
  try {
    parsedBody = req.body;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw Object.assign(new Error("Invalid request body"), {
        code: "INVALID_JSON",
      });
    }
    throw error;
  }

  if (parsedBody !== undefined) {
    if (
      Buffer.byteLength(JSON.stringify(parsedBody), "utf8") > MAX_BODY_BYTES
    ) {
      throw Object.assign(new Error("Request body too large"), {
        code: "BODY_TOO_LARGE",
      });
    }
    return parsedBody;
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += bytes.length;
    if (size > MAX_BODY_BYTES) {
      throw Object.assign(new Error("Request body too large"), {
        code: "BODY_TOO_LARGE",
      });
    }
    chunks.push(bytes);
  }

  const raw = Buffer.concat(chunks).toString("utf8");
  try {
    return raw ? JSON.parse(raw) : {};
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw Object.assign(new Error("Invalid JSON"), { code: "INVALID_JSON" });
    }
    throw error;
  }
}

module.exports = { MAX_BODY_BYTES, json, readJsonBody };
