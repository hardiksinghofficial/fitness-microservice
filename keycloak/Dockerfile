FROM quay.io/keycloak/keycloak:26.8.2

ENV KC_HTTP_PORT=8080 \
    KC_HOSTNAME_STRICT=false \
    KC_PROXY_HEADERS=xforwarded \
    JAVA_OPTS_APPEND="-Xms64m -Xmx160m -XX:MaxMetaspaceSize=128m"

COPY fitness-oauth2-realm.json /opt/keycloak/data/import/fitness-oauth2-realm.json

RUN /opt/keycloak/bin/kc.sh build

EXPOSE 8080

ENTRYPOINT ["/opt/keycloak/bin/kc.sh", "start-dev", "--import-realm"]
