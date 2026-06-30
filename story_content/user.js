window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
window.Script1 = function()
{
  var player = GetPlayer();

if (player.GetVar("GameWon") === true) {
    // 1. Create a container element over the slide layout
    var container = document.createElement("div");
    container.style.position = "absolute";
    container.style.top = "0px";
    container.style.left = "0px";
    container.style.width = "100%";
    container.style.height = "100%";
    container.style.overflow = "hidden";
    container.style.pointerEvents = "none"; // Allows clicking through particles
    container.style.zIndex = "9999";
    document.body.appendChild(container);

    // 2. Configuration for particles
    var colors = ["#FFC107", "#2196F3", "#4CAF50", "#E91E63", "#9C27B0", "#00BCD4"];
    var particleCount = 40; // Total count of falling squares

    // 3. Spawn individual particles loop
    for (var i = 0; i < particleCount; i++) {
        var particle = document.createElement("div");
        
        // Random dimensions and colors for squares
        var size = Math.floor(Math.random() * 8) + 8; // 8px to 16px
        particle.style.width = size + "px";
        particle.style.height = size + "px";
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.position = "absolute";
        particle.style.borderRadius = "2px"; // Slightly rounded edges
        
        // Random starting placements across top axis
        particle.style.left = Math.floor(Math.random() * 100) + "%";
        particle.style.top = "-20px";

        container.appendChild(particle);

        // 4. Animate each piece using built-in GSAP engine
        gsap.to(particle, {
            y: window.innerHeight + 50,
            x: "+=" + (Math.random() * 200 - 100), // Drifts left/right randomly
            rotation: Math.random() * 360,
            duration: Math.random() * 2 + 1.5, // Random drop speeds (1.5s to 3.5s)
            ease: "power1.out",
            delay: Math.random() * 0.5 // Staggered entry
        });
    }

    // 5. Clean up elements from DOM memory after animations complete
    setTimeout(function() {
        container.remove();
    }, 4000);
}

}

window.Script2 = function()
{
  var player = GetPlayer();
var current = player.GetVar("CurrentSquare");
var dice = player.GetVar("DiceRoll");

var target = current + dice;

// If the roll goes past 36, cancel the movement and stay in place
if (target > 36) { 
    player.SetVar("IsTurnActive", false);
} else {
    // 1. Relative Offset Grid Matrix
    var boardCoordinates = {
        0:  {x: 0,    y: 0}, 
        1:  {x: 412,  y: 704}, 2:  {x: 552,  y: 704}, 3:  {x: 692,  y: 704}, 4:  {x: 832,  y: 704}, 5:  {x: 972,  y: 704}, 6:  {x: 1112, y: 704},
        7:  {x: 1112, y: 564}, 8:  {x: 972,  y: 564}, 9:  {x: 832,  y: 564}, 10: {x: 692,  y: 564}, 11: {x: 552,  y: 564}, 12: {x: 412,  y: 564},
        13: {x: 412,  y: 424}, 14: {x: 552,  y: 424}, 15: {x: 692,  y: 424}, 16: {x: 832,  y: 424}, 17: {x: 972,  y: 424}, 18: {x: 1112, y: 424},
        19: {x: 1112, y: 284}, 20: {x: 972,  y: 284}, 21: {x: 832,  y: 284}, 22: {x: 692,  y: 284}, 23: {x: 552,  y: 284}, 24: {x: 412,  y: 284},
        25: {x: 412,  y: 144}, 26: {x: 552,  y: 144}, 27: {x: 692,  y: 144}, 28: {x: 832,  y: 144}, 29: {x: 972,  y: 144}, 30: {x: 1112, y: 144},
        31: {x: 1112, y: 14},  32: {x: 972,  y: 14},  33: {x: 835,  y: 14},  34: {x: 692,  y: 14},  35: {x: 552,  y: 14},  36: {x: 412,  y: 14}
    };

    // 2. Select the player token object
    var tokenElement = document.querySelector('[data-acc-text="playerToken"]') || 
                       document.querySelector('[data-acc-text="playertoken"]');

    if (tokenElement) {
        player.SetVar("IsTurnActive", true); // Lock inputs during animation
        let currentStep = current;

        function moveStep() {
            if (currentStep < target) {
                currentStep++;
                
                // 📍 STEP COUNTER PLACED HERE: Increments by 1 on every square moved
                var currentCount = player.GetVar("StepCounter") || 0;
                player.SetVar("StepCounter", currentCount + 1);

                var nextPos = boardCoordinates[currentStep];
                
                gsap.to(tokenElement, {
                    duration: 0.35,
                    x: nextPos.x,
                    y: nextPos.y,
                    ease: "power1.inOut",
                    onComplete: function() {
                        setTimeout(moveStep, 100); // 100ms pause on each square
                    }
                });
            } else {
                // Tracking route complete
                player.SetVar("CurrentSquare", target);
                player.SetVar("IsTurnActive", false);
                
                // FIX: If the player reaches the final square, set victory variable
                if (target === 36) {
                    player.SetVar("GameWon", true);
                }
                
                // Run Snake & Ladder collision verification
                checkObstacles(target, boardCoordinates, tokenElement, player);
            }
        }
        moveStep();
    }
}

function checkObstacles(square, boardCoordinates, tokenElement, player) {
    var finalSquare = square;
    
    // 🐍 SNAKES
    if (square === 11) finalSquare = 3;   
    if (square === 20) finalSquare = 16;  
    if (square === 25) finalSquare = 23; 
    if (square === 32) finalSquare = 28;
    
    // 🪜 LADDERS
    if (square === 6)  finalSquare = 18;  
    if (square === 12) finalSquare = 24;  
    if (square === 15) finalSquare = 27;  

    if (finalSquare !== square) {
        setTimeout(function() {
            var obstaclePos = boardCoordinates[finalSquare];
            
            gsap.to(tokenElement, {
                duration: 0.8,
                x: obstaclePos.x,
                y: obstaclePos.y,
                ease: "power2.out"
            });
            player.SetVar("CurrentSquare", finalSquare);
        }, 500);
    }
}

}

};
