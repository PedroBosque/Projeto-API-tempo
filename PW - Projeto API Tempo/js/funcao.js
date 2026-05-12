var map = L.map('map').setView([0, 0], 2);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap contributors'
}).addTo(map);

var marcador;
var circulo;
var chaveAPI = "f5fb689891fbff2022c1208f0f7d82d3";

window.onload = function () {
    var geo = document.getElementById("geo");
    var tempo = document.getElementById("tempo");

    geo.innerHTML = "Obtendo localização...";

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                var lat = position.coords.latitude;
                var lon = position.coords.longitude;
                var precisao = position.coords.accuracy;

                console.log(lat)
                console.log(lon)

                map.setView([lat, lon], 16);

                if (marcador) map.removeLayer(marcador);
                if (circulo) map.removeLayer(circulo);

                marcador = L.marker([lat, lon])
                    .addTo(map)
                    .bindPopup("Você está aqui")
                    .openPopup();

                circulo = L.circle([lat, lon], {
                    radius: precisao,
                    color: 'blue',
                    fillColor: '#3b82f6',
                    fillOpacity: 0.2
                }).addTo(map);

                geo.innerHTML = `Localização atual (±${Math.round(precisao)}m)`;

                buscarClimaPorCoordenada(lat, lon, tempo);
            },
            (error) => {
                geo.innerHTML = "Erro ao obter localização";
                console.error(error.message);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        geo.innerHTML = "Geolocalização não suportada";
    }
};

function buscarClimaPorCoordenada(lat, lon, tempo) {
    var url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${chaveAPI}&units=metric&lang=pt_br`;

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error("Erro ao buscar clima");
            return response.json();
        })
        .then(data => {
            var html = `<h2>${data.name}</h2>`;
            html += `<div class='temp'>${data.main.temp}°C</div>`;
            html += `<div class='clima'>${data.weather[0].description}</div>`;
            tempo.innerHTML = html;
        })
        .catch(() => {
            tempo.innerHTML = "Erro ao carregar clima";
        });
}

function consultarTempo() {
    var cidade = document.getElementById("cidade").value;
    var tempo = document.getElementById("tempo");

    var url = `https://api.openweathermap.org/data/2.5/weather?q=${cidade}&appid=${chaveAPI}&units=metric&lang=pt_br`;

    tempo.innerHTML = "Carregando...";

    fetch(url)
        .then(response => {
            if (!response.ok) throw new Error("Cidade não encontrada");
            return response.json();
        })
        .then(data => {
            var html = `<h2>${data.name}</h2>`;
            html += `<div class='temp'>${data.main.temp}°C</div>`;
            html += `<div class='clima'>${data.weather[0].description}</div>`;

            map.setView([data.coord.lat, data.coord.lon], 12);

            if (marcador) map.removeLayer(marcador);

            marcador = L.marker([data.coord.lat, data.coord.lon])
                .addTo(map)
                .bindPopup(data.name)
                .openPopup();

            tempo.innerHTML = html;
        })
        .catch(() => {
            tempo.innerHTML = "Cidade não encontrada";
        });
}