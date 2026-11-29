read "OWNER_EMAIL?E-mail: "
read -s "OWNER_PASSWORD?Heslo: "
echo

export OWNER_EMAIL OWNER_PASSWORD

yarn tsx --env-file=.env src/scripts/create-owner.ts

unset OWNER_EMAIL OWNER_PASSWORD