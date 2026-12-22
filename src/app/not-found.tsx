import Link from "next/link";

const NotFound = () => {
  return (
    <main className="page-container">
      <h1>Страница не найдена</h1>
      <Link href="/">На главную</Link>
    </main>
  );
};

export default NotFound;
