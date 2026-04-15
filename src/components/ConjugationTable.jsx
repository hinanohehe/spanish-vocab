export default function ConjugationTable({ conjugations }) {
  if (!conjugations) return null;
  return (
    <div className="conjugation-table">
      <div className="conjugation-title">Conjugaciones / 活用形</div>
      <table>
        <tbody>
          {Object.entries(conjugations).map(([pronoun, form]) => (
            <tr key={pronoun}>
              <td className="pronoun">{pronoun}</td>
              <td className="form">{form}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
