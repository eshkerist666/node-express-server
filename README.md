Вимоги
Перед початком роботи необхідно встановити:
- Node.js і npm;
- PostgreSQL;

Встановлення
1. Клонуйте репозиторій і перейдіть до каталогу проєкту:
   git clone <repository-url>
   cd roomly
2. Встановіть залежності:
   npm install
3. Створіть файли .env і .env.test у кореневому каталозі проєкту та заповніть параметри підключення до PostgreSQL. Приклади наведено в наступному розділі.
4. Ініціалізуйте основну та тестову бази даних:
   npm run db:init
   npm run db:init:test

Налаштування змінних середовища
Створіть файл .env у кореневому каталозі проєкту для основної бази даних:
  PORT=3000
  DB_HOST=localhost
  DB_PORT=5432
  DB_NAME=roomly
  DB_USER=postgres
  DB_PASSWORD=your_password
Створіть файл .env.test для тестової бази даних:
  PORT=3001
  DB_HOST=localhost
  DB_PORT=5432
  DB_NAME=roomly_test
  DB_USER=postgres
  DB_PASSWORD=your_password

Запуск застосунку
Запуск у режимі розробки:
  npm run dev
Компіляція TypeScript:
  npm run build
Запуск скомпільованого застосунку:
  npm start
Запуск тестів:
  npm run test
