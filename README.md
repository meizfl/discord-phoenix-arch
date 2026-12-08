# Discord Phoenix — Arch Linux

Сборщик пакета `discord-phoenix` для Arch Linux x86_64.
Получает последнюю development-сборку с серверов Discord, проверяет SHA-256
из официального манифеста и применяет [DiscordPhoenixPatcher](https://github.com/Vendicated/DiscordPhoenixPatcher).
Используется закреплённая ревизия патчера; исходный клиент всегда загружается заново.

## Установка

Скачайте `.pkg.tar.zst` из [Releases](https://github.com/meizfl/discord-phoenix-arch/releases/latest):

```bash
sudo pacman -U ./discord-phoenix-*.pkg.tar.zst
```

В каждом релизе есть `SHA256SUMS` и `phoenix-source.json` с версией,
официальным URL и контрольной суммой исходного архива.

## Сборка локально

Нужны Arch Linux, `base-devel` и Node.js 24 или новее:

```bash
git clone https://github.com/meizfl/discord-phoenix-arch.git
cd discord-phoenix-arch
sudo pacman -S --needed base-devel nodejs
makepkg -sf
```

Сборка выполняется обычным пользователем и требует доступа к интернету.
Для установки результата используйте `makepkg -sfi`.
Версия пакета определяется манифестом Discord. `epoch=1` обеспечивает обновление
с прежних пакетов с версией в виде даты. Патчер также включает Experiments по умолчанию.

## Ежедневные релизы

GitHub Actions запускает сборку ежедневно в **06:17, Europe/Tallinn**,
при изменении сборщика в `main` и вручную через **Actions → Daily Arch package → Run workflow**.
Название и тег релиза имеют формат `DDMMYYYY`, например `08122026`.
Повторный запуск в тот же день обновляет вложения существующего релиза.
Дату фиксирует начало задания; время запуска по расписанию может задерживаться GitHub.

Сборка идёт в контейнере `archlinux:base-devel`; `makepkg` запускается без прав root.
После успешной публикации бот сохраняет `build-info.json` в репозиторий.
Это также поддерживает активность репозитория, чтобы GitHub не отключил расписание
после 60 дней без коммитов. Дополнительные секреты не нужны: используется `GITHUB_TOKEN`.

Иконка окна Wayland привязана к ярлыку `com.discord.libdiscord.desktop`.
Это неофициальная упаковка Discord; права на клиент и логотип принадлежат их владельцам.
