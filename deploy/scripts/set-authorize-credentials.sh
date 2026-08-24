#!/usr/bin/env bash
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
  exec sudo -- "$0"
fi

ENV_FILE=/etc/kayvora/commerce.env
AUTH_ENDPOINT=https://api.authorize.net/xml/v1/request.api

if [[ ! -f "$ENV_FILE" ]]; then
  printf 'KAYVORA commerce environment file was not found.\n' >&2
  exit 1
fi

printf 'Authorize.Net API Login ID: '
IFS= read -r API_LOGIN_ID
printf 'Authorize.Net Transaction Key (hidden): '
IFS= read -r -s TRANSACTION_KEY
printf '\nAuthorize.Net Signature Key (hidden): '
IFS= read -r -s SIGNATURE_KEY
printf '\nAuthorize.Net Public Client Key (hidden): '
IFS= read -r -s PUBLIC_CLIENT_KEY
printf '\n'

# Windows SSH clients may preserve a trailing carriage return on piped input.
API_LOGIN_ID=${API_LOGIN_ID%$'\r'}
TRANSACTION_KEY=${TRANSACTION_KEY%$'\r'}
SIGNATURE_KEY=${SIGNATURE_KEY%$'\r'}
PUBLIC_CLIENT_KEY=${PUBLIC_CLIENT_KEY%$'\r'}

if [[ ! "$API_LOGIN_ID" =~ ^[A-Za-z0-9._-]{1,64}$ ]]; then
  printf 'API Login ID format is invalid.\n' >&2
  exit 1
fi
if [[ ! "$TRANSACTION_KEY" =~ ^[A-Za-z0-9]{8,128}$ ]]; then
  printf 'Transaction Key format is invalid.\n' >&2
  exit 1
fi
if [[ ! "$SIGNATURE_KEY" =~ ^[A-Fa-f0-9]{128}$ ]]; then
  printf 'Signature Key must be exactly 128 hexadecimal characters.\n' >&2
  exit 1
fi
if [[ ! "$PUBLIC_CLIENT_KEY" =~ ^[A-Za-z0-9_-]{20,256}$ ]]; then
  printf 'Public Client Key format is invalid.\n' >&2
  exit 1
fi

AUTH_RESPONSE=$(
  printf '%s' \
    "{\"authenticateTestRequest\":{\"merchantAuthentication\":{\"name\":\"$API_LOGIN_ID\",\"transactionKey\":\"$TRANSACTION_KEY\"}}}" \
  | curl --fail --silent --show-error \
      --header 'Content-Type: application/json' \
      --data-binary @- \
      "$AUTH_ENDPOINT"
)

if ! printf '%s' "$AUTH_RESPONSE" \
  | grep -Eq '"resultCode"[[:space:]]*:[[:space:]]*"Ok"'; then
  printf 'Authorize.Net rejected the API Login ID or Transaction Key. Nothing was changed.\n' >&2
  exit 1
fi

TEMP_FILE=$(mktemp)
trap 'rm -f "$TEMP_FILE"; unset API_LOGIN_ID TRANSACTION_KEY SIGNATURE_KEY PUBLIC_CLIENT_KEY AUTH_RESPONSE' EXIT

while IFS= read -r line; do
  case "$line" in
    AUTHORIZENET_ENV=*) printf 'AUTHORIZENET_ENV=production\n' ;;
    AUTHORIZENET_API_LOGIN_ID=*) printf 'AUTHORIZENET_API_LOGIN_ID=%s\n' "$API_LOGIN_ID" ;;
    AUTHORIZENET_TRANSACTION_KEY=*) printf 'AUTHORIZENET_TRANSACTION_KEY=%s\n' "$TRANSACTION_KEY" ;;
    AUTHORIZENET_SIGNATURE_KEY=*) printf 'AUTHORIZENET_SIGNATURE_KEY=%s\n' "$SIGNATURE_KEY" ;;
    AUTHORIZENET_PUBLIC_CLIENT_KEY=*) printf 'AUTHORIZENET_PUBLIC_CLIENT_KEY=%s\n' "$PUBLIC_CLIENT_KEY" ;;
    *) printf '%s\n' "$line" ;;
  esac
done < "$ENV_FILE" > "$TEMP_FILE"

install -o root -g root -m 0600 "$TEMP_FILE" "$ENV_FILE"
systemctl restart kayvora-commerce.service

READY=false
for attempt in 1 2 3 4 5 6 7 8 9 10; do
  if curl --fail --silent http://127.0.0.1:4320/api/checkout/config \
    | grep -q '"enabled":true'; then
    READY=true
    break
  fi
  sleep 1
done

if [[ "$READY" != true ]]; then
  printf 'Credentials were validated, but the commerce service did not become ready.\n' >&2
  exit 1
fi

printf 'Authorize.Net production credentials validated and installed.\n'
