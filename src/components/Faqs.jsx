import './Services.css';

// A list of [question, answer]
export default function Faqs({ faqs }) {
  if (!faqs.length) return null;
  return (
    <section className="service-faqs">
      <h2>Common questions</h2>
      {faqs.map(([question, answer]) => (
        <div key={question}>
          <h3>{question}</h3>
          <p>{answer}</p>
        </div>
      ))}
    </section>
  );
}
