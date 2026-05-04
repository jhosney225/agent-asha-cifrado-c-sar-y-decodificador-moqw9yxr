
```javascript
const Anthropic = require("@anthropic-ai/sdk");
const readline = require("readline");

const client = new Anthropic();

// Caesar cipher implementation
function caesarCipher(text, shift) {
  return text
    .split("")
    .map((char) => {
      if (/[a-z]/.test(char)) {
        return String.fromCharCode(
          ((char.charCodeAt(0) - 97 + shift) % 26) + 97
        );
      } else if (/[A-Z]/.test(char)) {
        return String.fromCharCode(
          ((char.charCodeAt(0) - 65 + shift) % 26) + 65
        );
      }
      return char;
    })
    .join("");
}

// Caesar decipher (shift in opposite direction)
function caesarDecipher(text, shift) {
  return caesarCipher(text, (26 - shift) % 26);
}

// Try all possible shifts and find the most likely plaintext
function crackCaesar(ciphertext) {
  const results = [];
  for (let shift = 0; shift < 26; shift++) {
    const decrypted = caesarDecipher(ciphertext, shift);
    results.push({ shift, text: decrypted });
  }
  return results;
}

async function analyzeDecryption(
  originalText,
  encryptedText,
  shift,
  conversationHistory
) {
  conversationHistory.push({
    role: "user",
    content: `I encrypted the text "${originalText}" using Caesar cipher with shift ${shift}.
The encrypted text is: "${encryptedText}"
Can you verify this is correct and explain how Caesar cipher works?`,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system:
      "You are a cryptography expert. Help analyze and explain Caesar cipher encryption and decryption.",
    messages: conversationHistory,
  });

  const assistantMessage = response.content[0].text;
  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function analyzeCracking(
  ciphertext,
  possiblePlaintexts,
  conversationHistory
) {
  const topResults = possiblePlaintexts.slice(0, 3);
  const resultsText = topResults
    .map((r) => `Shift ${r.shift}: "${r.text}"`)
    .join("\n");

  conversationHistory.push({
    role: "user",
    content: `I have a Caesar cipher text: "${ciphertext}"
Here are the top possible decryptions:
${resultsText}

Which one looks like valid English and why? How would you approach cracking Caesar cipher in practice?`,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 1024,
    system:
      "You are a cryptography expert. Help analyze and explain Caesar cipher attacks and frequency analysis.",
    messages: conversationHistory,
  });

  const assistantMessage = response.content[0].text;
  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const question = (prompt) => {
    return new Promise((resolve) => {
      rl.question(prompt, resolve);
    });
  };

  console.log("\n=== Caesar Cipher Encryption/Decryption Tool ===\n");
  console.log("This tool demonstrates Caesar cipher with Claude AI analysis.\n");

  let conversationHistory = [];

  // Demo 1: Encrypt a message
  console.log("--- Demo 1: Encrypting a message ---");
  const originalText = "Hello World";
  const shiftAmount = 3;

  console.log(`Original text: "${originalText}"`);
  console.log(`Shift amount: ${shiftAmount}`);

  const encrypted = caesarCipher(originalText, shiftAmount);
  console.log(`Encrypted text: "${encrypted}"`);
  console.log("Sending to Claude for analysis...\n");

  const encryptionAnalysis = await analyzeDecryption(
    originalText,
    encrypted,
    shiftAmount,
    conversationHistory
  );
  console.log("Claude's analysis:");
  console.log(encryptionAnalysis);
  console.log("\n");

  // Demo 2: Decrypt with known shift
  console.log("--- Demo 2: Decrypting with known shift ---");
  const decrypted = caesarDecipher(encrypted, shiftAmount);
  console.log(`Encrypted text: "${encrypted}"`);
  console.log(`Shift amount: ${shiftAmount}`);
  console.log(`Decrypted text: "${decrypted}"`);
  console.log("\n");

  // Demo 3: Crack Caesar cipher (brute force)
  console.log("--- Demo 3: Cracking Caesar cipher (brute force) ---");
  const secretMessage = "The quick brown fox jumps over the lazy dog";
  const unknownShift = 7;
  const secretEncrypted = caesarCipher(secretMessage, unknownShift);

  console.log(`Encrypted message: "${secretEncrypted}"`);
  console.log("Attempting to crack without knowing the shift...\n");

  const crackResults = crackCaesar(secretEncrypted);
  console.log("Top 5 possible decryptions:");
  crackResults.slice(0, 5).forEach((result) => {
    console.log(`  Shift ${result.shift}: "${result.text}"`);
  });
  console.log("\nSending analysis to Claude..