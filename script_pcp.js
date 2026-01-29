
    var canvas = document.getElementById("menuShipCanvas"); 
    var ctx = canvas.getContext("2d");

    window.onload = () => {
        updateStateFromUI();
    };

    function updateStateFromUI() {
        const fcl1 = document.getElementById("fcl1Input").value
        const fcl2 = document.getElementById("fcl2Input").value
        drawCharacter(fcl1, fcl2);
    }

    function drawCharacter(fcl1, fcl2) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.save();
    ctx.beginPath();
    ctx.shadowBlur = 15;
    ctx.shadowColor = "orange";
    ctx.moveTo(190,300);
    ctx.lineTo(195,320);
    ctx.lineTo(185,310);
    ctx.lineTo(185,330);
    ctx.lineTo(175,320);
    ctx.lineTo(165,340);
    ctx.lineTo(165,320);
    ctx.lineTo(155,330);
    ctx.lineTo(165,300);
    ctx.closePath();
    ctx.fillStyle = 'orange';
    ctx.fill();

    ctx.beginPath();
    ctx.shadowBlur = 15;
    ctx.shadowColor = "orange";
    ctx.moveTo(210,300);
    ctx.lineTo(200,330);
    ctx.lineTo(210,320);
    ctx.lineTo(210,340);
    ctx.lineTo(220,320);
    ctx.lineTo(225,350);
    ctx.lineTo(230,325);
    ctx.lineTo(240,335);
    ctx.lineTo(235,300);
    ctx.closePath();
    ctx.fillStyle = 'orange';
    ctx.fill();
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(190,280);
    ctx.lineTo(190,300);
    ctx.lineTo(165,300);
    ctx.lineTo(165,260);
    ctx.lineTo(75,260);
    ctx.lineTo(200,120);
    ctx.lineTo(325,260);
    ctx.lineTo(235,260);
    ctx.lineTo(235,300);
    ctx.lineTo(210,300);
    ctx.lineTo(210,280);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.stroke();
    ctx.fillStyle = "gray";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(90,290);
    ctx.lineTo(200,150);
    ctx.lineTo(310,290);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.stroke();
    ctx.fillStyle = fcl2;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(130,270);
    ctx.lineTo(200,70);
    ctx.lineTo(270,270);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.stroke();
    ctx.fillStyle = fcl1;
    ctx.fill();

    ctx.save();
    ctx.translate(200, 200); 
    ctx.scale(1, 1.5); 
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, 2 * Math.PI);
    ctx.lineWidth = 3;
    ctx.strokeStyle = "black";
    ctx.stroke();
    ctx.fillStyle = '#5ce1e6';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowBlur = 25;
    ctx.shadowColor = "#FFFFFF";
    ctx.translate(210, 190); 
    ctx.scale(1, 2); 
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, 2 * Math.PI);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.restore();

    }