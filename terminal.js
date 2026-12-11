#!/usr/bin/env node
// OS Terminal (Node.js). Run with: node terminal.js
const readline = require("readline");
const fs = require("fs");

const OSES = {
  "raspberry pi os": { file: "raspberry-pi-os", label: "Raspberry Pi OS", note: "for Raspberry Pi", host: "raspberrypi", user: "pi", sizeMB: 1180,
    boot: ["Booting Linux on physical CPU 0x0", "Raspberry Pi 4 Model B Rev 1.4", "Mounting root filesystem (ext4)", "Started Network Manager", "Started Desktop Session Manager", "Reached target Graphical Interface"],
    cmds: { ls: "Desktop  Documents  Downloads  Pictures  python_games", uname: "Linux raspberrypi 6.6.20+rpt-rpi-v8 aarch64 GNU/Linux", pwd: "/home/pi", apps: "Chromium  Thonny  Terminal  File Manager  Scratch" } },
  "enztel os alpha": { file: "enztel-os-alpha", label: "Enztel OS Alpha", note: "early preview build", host: "enztel-alpha", user: "alpha", sizeMB: 420,
    boot: ["Enztel bootloader v0.1", "Loading kernel (alpha)", "Starting services (unstable)", "Warning: preview build, some apps are missing", "Desktop ready"],
    cmds: { ls: "Chrome  TextEditor  FileManager", uname: "EnztelOS 0.1-alpha", pwd: "/home/alpha", apps: "Chrome  Text Editor  File Manager" } },
  "enztel os": { file: "enztel-os", label: "Enztel OS", note: "standard edition", host: "enztel", user: "user", sizeMB: 780,
    boot: ["Enztel bootloader v1.0", "Loading kernel", "Mounting system volume", "Starting services", "Desktop ready"],
    cmds: { ls: "Chrome  TextEditor  FileManager  Calculator", uname: "EnztelOS 1.0", pwd: "/home/user", apps: "Chrome  Text Editor  File Manager  Calculator" } },
  "enztel os professional": { file: "enztel-os-professional", label: "Enztel OS Professional", note: "for power users", host: "enztel-pro", user: "pro", sizeMB: 1350,
    boot: ["Enztel bootloader v1.0 (Pro)", "Loading kernel", "Mounting encrypted system volume", "Starting developer tools", "Starting services", "Desktop ready"],
    cmds: { ls: "Chrome  TextEditor  FileManager  Calculator  DevTools", uname: "EnztelOS 1.0 Professional", pwd: "/home/pro", apps: "Chrome  Text Editor  File Manager  Calculator  DevTools" } },
  "enztel os business": { file: "enztel-os-business", label: "Enztel OS Business", note: "for teams and offices", host: "enztel-biz", user: "staff", sizeMB: 1500,
    boot: ["Enztel bootloader v1.0 (Business)", "Loading kernel", "Joining organization network", "Applying group policies", "Starting services", "Desktop ready"],
    cmds: { ls: "Chrome  TextEditor  FileManager  Calculator  Admin", uname: "EnztelOS 1.0 Business", pwd: "/home/staff", apps: "Chrome  Text Editor  File Manager  Calculator  Admin Console" } },
  "webos": { file: "webos", label: "webOS", note: "for smart TVs", host: "tv", user: "tv", sizeMB: 960,
    boot: ["Starting webOS TV runtime", "Loading launcher", "Connecting to network", "Scanning HDMI inputs", "Home screen ready"],
    cmds: { ls: "Home  Inputs  Apps  Settings", uname: "webOS TV 6.0", pwd: "/media/home", apps: "Live TV  Web Browser  Settings  Inputs" } },
  "tecno os": { file: "tecno-os", label: "Tecno OS", note: "Android-based", host: "tecno", user: "user", sizeMB: 1650,
    boot: ["Tecno logo", "Starting Android runtime", "Optimizing apps", "Starting system UI", "Lock screen ready"],
    cmds: { ls: "Phone  Messages  Camera  Gallery  Play Store", uname: "Android 14 (Tecno OS)", pwd: "/storage/emulated/0", apps: "Phone  Messages  Camera  Gallery  Play Store" } },
};
const ALIASES = { "raspberry pi": "raspberry pi os", "enztel os pro": "enztel os professional", "enztel os biz": "enztel os business", "web os": "webos", tecno: "tecno os" };

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let mode = "term", current = null, busy = false;

const setPrompt = () => rl.setPrompt(mode === "os" ? `${current.user}@${current.host}$ ` : mode === "pick" ? "os> " : "term$ ");

async function install(key) {
  const os = OSES[key];
  busy = true;
  console.log(`Downloading ${os.file}.term (${os.sizeMB} MB)...`);
  for (let i = 0; i <= 20; i++) {
    process.stdout.write(`\r[${"#".repeat(i)}${"-".repeat(20 - i)}] ${i * 5}%`);
    await sleep(70);
  }
  const data = { format: "term", version: 1, name: os.label, host: os.host, user: os.user, boot: os.boot, commands: os.cmds };
  fs.writeFileSync(`${os.file}.term`, JSON.stringify(data, null, 2));
  console.log(`\nSaved ${os.file}.term in ${process.cwd()}`);
  console.log(`\nStarting ${os.label} simulation...`);
  for (const line of os.boot) { console.log(`[  OK  ] ${line}`); await sleep(320); }
  console.log(`\n${os.label} is running. Type help for commands, exit to return.`);
  current = os; mode = "os"; busy = false;
}

rl.on("line", async (raw) => {
  if (busy) return;
  const c = raw.trim().toLowerCase();
  if (c) {
    if (mode === "os") {
      const o = current;
      if (c === "help") console.log(`Commands in ${o.label}: ls, pwd, uname, apps, whoami, exit`);
      else if (c === "exit") { console.log(`Shutting down ${o.label}...`); mode = "term"; current = null; console.log("Back in the terminal. Type de/os to run another system."); }
      else if (c === "whoami") console.log(o.user);
      else if (o.cmds[c]) console.log(o.cmds[c]);
      else console.log(`${c}: command not found`);
    } else if (c === "de/os") {
      console.log("Operating systems this terminal can run:");
      Object.values(OSES).forEach((o) => console.log("  " + o.label.padEnd(26) + o.note));
      console.log("\nType the operating system:");
      mode = "pick";
    } else if (c === "help") console.log("de/os  list the operating systems you can run\nexit   quit the terminal");
    else if (c === "exit" && mode === "term") { rl.close(); return; }
    else if (mode === "pick") {
      const key = OSES[c] ? c : ALIASES[c];
      if (key) { mode = "term"; await install(key); }
      else console.log("Unknown operating system. Type one of the names above, or type de/os to see the list again.");
    } else console.log(`${c}: command not found. Type de/os to see the operating systems.`);
  }
  setPrompt(); rl.prompt();
});

console.log("OS Terminal\nRun operating system simulations. Type de/os to begin.");
setPrompt(); rl.prompt();
