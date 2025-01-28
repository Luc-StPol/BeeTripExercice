const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5000;


app.use(cors());

app.use(express.json());


const calculateGamesPerSet = (points, player1Name, player2Name) => {

    let currentPlayer1Points = 0;
    let currentPlayer2Points = 0;

    let setResults = [];
    let currentSetPlayer1Games = 0;
    let currentSetPlayer2Games = 0;

    let player1Sets = 0;
    let player2Sets = 0;

    let currentGame = { player1Points: 0, player2Points: 0, player1Score: '', player2Score: '' };

    // Parcourir tous les points
    for (let i = 0; i < points.length; i++) {
        const point = points[i];

        // Incrémenter les points du joueur qui a gagné le point
        if (point === player1Name) {
            currentPlayer1Points++;
        } else if (point === player2Name) {
            currentPlayer2Points++;
        }

        // Vérifier si un joueur gagne un jeu
        if (currentPlayer1Points >= 4 && currentPlayer1Points - currentPlayer2Points >= 2) {
            currentSetPlayer1Games++;
            currentPlayer1Points = 0;
            currentPlayer2Points = 0;
        } else if (currentPlayer2Points >= 4 && currentPlayer2Points - currentPlayer1Points >= 2) {
            currentSetPlayer2Games++;
            currentPlayer1Points = 0;
            currentPlayer2Points = 0;
        }

        // Vérifier si un set est terminé
        if (
            (currentSetPlayer1Games >= 6 && currentSetPlayer1Games - currentSetPlayer2Games >= 2) ||
            (currentSetPlayer2Games >= 6 && currentSetPlayer2Games - currentSetPlayer1Games >= 2) ||
            (currentSetPlayer1Games === 7 && currentSetPlayer2Games === 5) ||
            (currentSetPlayer2Games === 7 && currentSetPlayer1Games === 5)
        ) {
            setResults.push({
                player1Games: currentSetPlayer1Games,
                player2Games: currentSetPlayer2Games,
            });

            if (currentSetPlayer1Games > currentSetPlayer2Games) {
                player1Sets++;
            } else {
                player2Sets++;
            }

            currentSetPlayer1Games = 0;
            currentSetPlayer2Games = 0;

            // Arrêter le traitement si un joueur a gagné 3 sets
            if (player1Sets >= 3 || player2Sets >= 3) {
                break;
            }
        }

        // Vérifier si un jeu décisif doit être joué
        if (currentSetPlayer1Games === 6 && currentSetPlayer2Games === 6) {
            let player1TieBreakPoints = 0;
            let player2TieBreakPoints = 0;

            for (let j = i; j < points.length; j++) {
                const tieBreakPoint = points[j];

                // Incrémenter les points du joueur qui a gagné le point dans le tie-break
                if (tieBreakPoint === player1Name) {
                    player1TieBreakPoints++;
                } else if (tieBreakPoint === player2Name) {
                    player2TieBreakPoints++;
                }

                // Vérifier si un joueur gagne le tie-break
                if (player1TieBreakPoints >= 7 && player1TieBreakPoints - player2TieBreakPoints >= 2) {
                    currentSetPlayer1Games++;
                    i = j;
                    break;
                } else if (player2TieBreakPoints >= 7 && player2TieBreakPoints - player1TieBreakPoints >= 2) {
                    currentSetPlayer2Games++;
                    i = j;
                    break;
                }
            }

            setResults.push({
                player1Games: currentSetPlayer1Games,
                player2Games: currentSetPlayer2Games,
            });

            if (currentSetPlayer1Games > currentSetPlayer2Games) {
                player1Sets++;
            } else {
                player2Sets++;
            }

            currentSetPlayer1Games = 0;
            currentSetPlayer2Games = 0;

            // Arrêter la partie si un joueur a gagné 3 sets
            if (player1Sets >= 3 || player2Sets >= 3) {
                break;
            }
        }

        // Calculer le score en cours
        if (currentPlayer1Points >= 3 && currentPlayer2Points >= 3) {
            if (currentPlayer1Points === currentPlayer2Points) {
                currentGame.player1Score = '40';
                currentGame.player2Score = '40';
            } else if (currentPlayer1Points > currentPlayer2Points) {
                currentGame.player1Score = 'AV';
                currentGame.player2Score = '-';
            } else {
                currentGame.player1Score = '-';
                currentGame.player2Score = 'AV';
            }
        } else {
            const pointsToScore = (points) => {
                switch (points) {
                    case 0: return '0';
                    case 1: return '15';
                    case 2: return '30';
                    case 3: return '40';
                    default: return '';
                }
            };
            currentGame.player1Score = pointsToScore(currentPlayer1Points);
            currentGame.player2Score = pointsToScore(currentPlayer2Points);
        }


    }

    // Ajouter le dernier set s'il n'est pas vide
    if (currentSetPlayer1Games > 0 || currentSetPlayer2Games > 0) {
        setResults.push({
            player1Games: currentSetPlayer1Games,
            player2Games: currentSetPlayer2Games,
        });

        if (currentSetPlayer1Games > currentSetPlayer2Games) {
            player1Sets++;
        } else {
            player2Sets++;
        }
    }

    return {
        setResults,
        currentGame: {
            player1Points: currentPlayer1Points,
            player2Points: currentPlayer2Points,
            player1Score: currentGame.player1Score,
            player2Score: currentGame.player2Score,
        },
        winner: player1Sets >= 3 ? player1Name : player2Sets >= 3 ? player2Name : null
    };
};


app.post('/calculate', (req, res) => {
    const { points, player1Name, player2Name } = req.body;

    const { setResults, currentGame, winner } = calculateGamesPerSet(points, player1Name, player2Name);
    res.json({ setResults, currentGame, winner });
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
