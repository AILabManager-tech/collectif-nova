import Link from "next/link";

export default function NonTrouvee() {
  return (
    <div className="accueil">
      <h1>Page introuvable</h1>
      <p>Cette adresse ne mène à rien. Les cinq modèles sont sur l&apos;accueil.</p>
      <p>
        <Link href="/" style={{ color: "#fff" }}>Retour à l&apos;accueil</Link>
      </p>
    </div>
  );
}
