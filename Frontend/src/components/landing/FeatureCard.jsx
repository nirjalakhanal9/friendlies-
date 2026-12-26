export default function FeatureCard({ number, title, description }) {
  return (
    <article className="border-b border-[#deddd6] py-6">
      <span className="text-sm font-medium text-[#a45b4c]">
        {String(number).padStart(2, "0")}
      </span>
      <h3 className="mt-3 text-lg font-semibold text-[#292a26]">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-[#73746d]">{description}</p>
    </article>
  );
}
