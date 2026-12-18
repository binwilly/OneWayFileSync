const RECEP = employerCost(1291680, 100000);
const CLEAN = employerCost(1278222, 100000);

const CASES = {
  mitre: {
    m2: 250,
    rent: 1500000,
    nFlex: 12,
    nFixed: 10,
    nOff: 3,
    overbook: 1.3,
    days: 40,
    hours: 40,
    pDay: 12000,
    pMeet: 10000,
    fteR: 1,
    fteC: 0.5,
    cleanCash: 0,
    other: 400000,
    tariff: "t2",
    kwh: 2400,
    kwPico: 20,
    kwFuera: 10,
    note: "Mitre al 900, 250 m², con recepcionista y media jornada de limpieza. Es el local grande más razonable que sigue publicado, y con personal el mes no cierra ni al 80%.",
  },
  mitreOwner: {
    m2: 250,
    rent: 1500000,
    nFlex: 12,
    nFixed: 10,
    nOff: 3,
    overbook: 1.3,
    days: 40,
    hours: 40,
    pDay: 12000,
    pMeet: 10000,
    fteR: 0,
    fteC: 0.5,
    cleanCash: 0,
    other: 400000,
    tariff: "t2",
    kwh: 2400,
    kwPico: 20,
    kwFuera: 10,
    note: "El mismo local, atendido por el dueño. Al 60% todavía pierde. Recién se acerca al equilibrio si la ocupación queda alta y estable, algo que en esta ciudad no está demostrado.",
  },
  alsina: {
    m2: 230,
    rent: 1000000,
    nFlex: 8,
    nFixed: 6,
    nOff: 3,
    overbook: 1.3,
    days: 24,
    hours: 24,
    pDay: 12000,
    pMeet: 10000,
    fteR: 0,
    fteC: 0,
    cleanCash: 220000,
    other: 320000,
    tariff: "t1g",
    kwh: 1600,
    kwPico: 8,
    kwFuera: 5,
    note: "Casa en Alsina al 600. El aviso dice que sirve para oficinas. Al 60% casi empata, pero es una casa antigua: la obra puede costar mucho más que el supuesto de acondicionamiento menor.",
  },
  belgrano: {
    m2: 65,
    rent: 750000,
    nFlex: 3,
    nFixed: 2,
    nOff: 1,
    overbook: 1.3,
    days: 12,
    hours: 10,
    pDay: 12000,
    pMeet: 10000,
    fteR: 0,
    fteC: 0,
    cleanCash: 180000,
    other: 200000,
    tariff: "t1g",
    kwh: 650,
    kwPico: 8,
    kwFuera: 5,
    note: "Belgrano al 1400 tiene 65 m² cubiertos y pide $750.000. El alquiler por metro es alto y el espacio no llega a cubrir costos ni con ocupación optimista.",
  },
};

const fields = {
  rent: document.getElementById("rent"),
  pFixed: document.getElementById("pFixed"),
  pFlex: document.getElementById("pFlex"),
  pOff: document.getElementById("pOff"),
  fteR: document.getElementById("fteR"),
  fteC: document.getElementById("fteC"),
  cleanCash: document.getElementById("cleanCash"),
  occ: document.getElementById("occ"),
};

let current = structuredClone(CASES.mitre);

function employerCost(basic, norem) {
  const cash = basic + norem + (basic + norem) / 12;
  return cash * 1.4768;
}

function electricity(tariff, kwh, kwPico, kwFuera) {
  if (tariff === "t2") {
    const energy = kwh * 0.5 * 167.3031 + kwh * 0.5 * 164.741;
    return 65032.13 + kwPico * 18803.38 + kwFuera * 13121.1 + energy;
  }
  if (kwh <= 1000) return 23013.74 + kwh * 368.8012;
  if (kwh < 2000) return 114386.5 + kwh * 303.1138;
  return 148240.36 + kwh * 303.7673;
}

function money(n) {
  const sign = n < 0 ? "-" : "";
  return sign + "$" + new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 }).format(Math.round(Math.abs(n)));
}

function readNumber(input) {
  const n = Number(input.value);
  return Number.isFinite(n) ? n : 0;
}

function applyCase(key) {
  current = structuredClone(CASES[key]);
  fields.rent.value = current.rent;
  fields.pFixed.value = 125000;
  fields.pFlex.value = 110000;
  fields.pOff.value = 280000;
  fields.fteR.value = current.fteR;
  fields.fteC.value = current.fteC;
  fields.cleanCash.value = current.cleanCash;
  document.querySelectorAll(".preset").forEach((btn) => {
    btn.classList.toggle("is-on", btn.dataset.case === key);
  });
  render();
}

function render() {
  const occ = readNumber(fields.occ) / 100;
  document.getElementById("occOut").textContent = Math.round(occ * 100) + "%";

  const rent = readNumber(fields.rent);
  const pFixed = readNumber(fields.pFixed);
  const pFlex = readNumber(fields.pFlex);
  const pOff = readNumber(fields.pOff);
  const fteR = readNumber(fields.fteR);
  const fteC = readNumber(fields.fteC);
  const cleanCash = readNumber(fields.cleanCash);

  const flex = current.nFlex * current.overbook * occ * pFlex;
  const fixed = current.nFixed * occ * pFixed;
  const office = current.nOff * occ * pOff;
  const day = current.days * current.pDay;
  const meet = current.hours * current.pMeet;
  const revenue = flex + fixed + office + day + meet;

  const labor = fteR * RECEP + fteC * CLEAN + cleanCash;
  const luz = electricity(current.tariff, current.kwh, current.kwPico, current.kwFuera);
  const internet = 53000;
  const costs = rent + labor + luz + internet + current.other;
  const ebitda = revenue - costs;

  const capacity = current.nFlex * current.overbook * pFlex + current.nFixed * pFixed + current.nOff * pOff;
  const breakEven = capacity > 0 ? (costs - day - meet) / capacity : null;

  document.getElementById("rev").textContent = money(revenue);
  document.getElementById("costs").textContent = money(costs);
  document.getElementById("ebitda").textContent = money(ebitda);
  document.getElementById("be").textContent =
    breakEven === null ? "—" : new Intl.NumberFormat("es-AR", { style: "percent", maximumFractionDigits: 0 }).format(breakEven);

  const box = document.getElementById("ebitdaBox");
  box.classList.toggle("is-bad", ebitda < 0);
  box.classList.toggle("is-good", ebitda >= 0);

  document.getElementById("caseNote").textContent = current.note;

  const rows = [
    ["Puestos flex", flex],
    ["Puestos fijos", fixed],
    ["Oficinas", office],
    ["Pases diarios", day],
    ["Sala de reuniones", meet],
    ["Alquiler", -rent],
    ["Personal", -labor],
    ["Luz EDES, sin IVA", -luz],
    ["Internet", -internet],
    ["Otros fijos", -current.other],
  ];
  document.getElementById("breakdown").innerHTML = rows
    .map(([label, value]) => `<dt>${label}</dt><dd>${money(value)}</dd>`)
    .join("");
}

document.querySelectorAll(".preset").forEach((btn) => {
  btn.addEventListener("click", () => applyCase(btn.dataset.case));
});

Object.values(fields).forEach((input) => {
  input.addEventListener("input", render);
});

render();
