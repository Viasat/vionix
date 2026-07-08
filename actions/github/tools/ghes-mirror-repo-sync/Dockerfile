FROM <docker-registry>/alpine

RUN apk add --no-cache git openssh-client jq && \
  echo "StrictHostKeyChecking no" >> /etc/ssh/ssh_config

ADD *.sh /

ENTRYPOINT ["/entrypoint.sh"]
