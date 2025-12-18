const API_KEY = "hLSzM0fUJ8g6mMyGGlOmsFe5PiXFfJ6HGi40JwLoazAH2LhJHEKvdQhiHnkQuwG0";
let currentTeam = null;

let ornaments = JSON.parse(localStorage.getItem("ornaments")) || [];

function fetchTeam() {
    const num = teamInput.value.trim();

    if (!num) {
        alert("Takım numarası gir");
        return;
    }

    fetch(`https://www.thebluealliance.com/api/v3/team/frc${num}`, {
        headers: {
            "X-TBA-Auth-Key": API_KEY
        }
    })
        .then(res => {
            if (!res.ok) throw new Error();
            return res.json();
        })
        .then(data => {
            currentTeam = {
                key: data.key,
                number: data.team_number,
                name: data.nickname || "Unknown Team",
                logo: null
            };

            teamPreview.classList.remove("hidden");
            teamPreview.innerHTML = `
      <strong>Team ${currentTeam.number}</strong><br>
      ${currentTeam.name}
    `;
        })
        .catch(() => {
            alert("Takım bulunamadı");
            currentTeam = null;
        });
}

function addTeam() {
    if (!currentTeam) {
        alert("Önce takımı getir");
        return;
    }

    const ornament = {
        key: currentTeam.key,
        number: currentTeam.number,
        name: currentTeam.name,
        x: Math.random() * 300 + 50,
        y: Math.random() * 320 + 50
    };

    ornaments.push(ornament);
    save();
    render();

    // 🔥 KRİTİK KISIM (reset)
    currentTeam = null;
    teamInput.value = "";
    teamPreview.classList.add("hidden");
}


function generateBadge(num) {
    return `data:image/svg+xml;utf8,
  <svg xmlns='http://www.w3.org/2000/svg' width='100' height='100'>
    <defs>
      <radialGradient id='g'>
        <stop offset='0%' stop-color='#fff'/>
        <stop offset='100%' stop-color='#ffd700'/>
      </radialGradient>
    </defs>
    <circle cx='50' cy='50' r='48' fill='url(#g)'/>
    <text x='50%' y='56%' font-size='28' text-anchor='middle' fill='black'>${num}</text>
  </svg>`;
}

function placeTeam() {
    const ornament = {
        ...currentTeam,
        x: Math.random() * 300 + 50,
        y: Math.random() * 320 + 50
    };

    ornaments.push(ornament);
    save();
    render();
}

function save() {
    localStorage.setItem("ornaments", JSON.stringify(ornaments));
}

function render() {
    treeLayer.innerHTML = "";

    ornaments.forEach(o => {
        const el = document.createElement("div");
        el.className = "ornament";
        el.style.left = o.x + "px";
        el.style.top = o.y + "px";


        el.innerHTML = `
      <div class="num">${o.number}</div>
      <div class="name">${o.name}</div>
    `;

        let offsetX = 0;
        let offsetY = 0;
        let dragging = false;
        el.addEventListener("contextmenu", e => {
            e.preventDefault();

            if (confirm(`Team ${o.number} – ${o.name} silinsin mi?`)) {
                ornaments = ornaments.filter(t => t !== o);
                save();
                render();
            }
        });


        el.addEventListener("mousedown", e => {
            dragging = true;
            offsetX = e.clientX - el.offsetLeft;
            offsetY = e.clientY - el.offsetTop;
            el.style.cursor = "grabbing";
        });

        document.addEventListener("mousemove", e => {
            if (!dragging) return;
            o.x = e.clientX - offsetX;
            o.y = e.clientY - offsetY;
            el.style.left = o.x + "px";
            el.style.top = o.y + "px";
        });

        document.addEventListener("mouseup", () => {
            if (!dragging) return;
            dragging = false;
            el.style.cursor = "grab";
            save();
        });

        treeLayer.appendChild(el);
    });
}


render();
