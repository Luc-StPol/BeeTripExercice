import React, { useState } from 'react';
import axios from 'axios';

const App = () => {
  const [player1Name, setPlayer1Name] = useState('');
  const [player2Name, setPlayer2Name] = useState('');
  const [player1Level, setPlayer1Level] = useState(1);
  const [player2Level, setPlayer2Level] = useState(1);
  const [points, setPoints] = useState([]);
  const [result, setResult] = useState(null);

  // Générer les points aléatoires
  const generatePoints = () => {
    const totalPoints = 150;
    const newPoints = [];
    for (let i = 0; i < totalPoints; i++) {
      // Calculer les chances de chaque joueur en fonction de leur niveau
      const player1Chance = player1Level / (player1Level + player2Level);
      const winner = Math.random() < player1Chance ? player1Name : player2Name;
      newPoints.push(winner);
    }
    setPoints(newPoints);
  };

  // Envoyer les points au back-end pour calculer les résultats
  const calculateResult = async () => {
    try {
      const response = await axios.post('http://localhost:5000/calculate', {
        points,
        player1Name,
        player2Name,
      });
      setResult(response.data);
    } catch (error) {
      console.error("Erreur lors de l'appel au back-end", error);
    }
  };

  return (
    <div>
      <h1>Simulation de Match de Tennis</h1>
      <div>
        <input
          type="text"
          placeholder="Nom Joueur 1"
          value={player1Name}
          onChange={(e) => setPlayer1Name(e.target.value)}
        />
        <input
          type="number"
          placeholder="Niveau Joueur 1 (1 à 10)"
          value={player1Level}
          onChange={(e) => setPlayer1Level(Number(e.target.value))}
          min="1"
          max="10"
        />
        <input
          type="text"
          placeholder="Nom Joueur 2"
          value={player2Name}
          onChange={(e) => setPlayer2Name(e.target.value)}
        />
        <input
          type="number"
          placeholder="Niveau Joueur 2 (1 à 10)"
          value={player2Level}
          onChange={(e) => setPlayer2Level(Number(e.target.value))}
          min="1"
          max="10"
        />
      </div>

      <button onClick={generatePoints}>Générer les points</button>
      <button onClick={calculateResult}>Calculer le résultat</button>

      <h2>Points générés:</h2>
      <pre>{points.join(', ')}</pre>

      {result && (
        <div>
          {result.winner ? (
            <h2>Gagnant: {result.winner}</h2>
          ) : (
            <h2>Résultat : Jeu en cours, pas de vainqueur</h2>
          )}
          <h3>Résultats par Set</h3>
          {result.setResults.map((set, index) => (
            <div key={index}>
              <p>Set {index + 1} :</p>
              <p>{player1Name}: {set.player1Games} </p>
              <p>{player2Name}: {set.player2Games} </p>
            </div>
          ))}

          <div>
            <h3>Current Game</h3>
            <p>{player1Name} : {result.currentGame.player1Score}</p>
            <p>{player2Name} : {result.currentGame.player2Score}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
