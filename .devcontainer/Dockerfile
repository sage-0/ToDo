FROM mcr.microsoft.com/vscode/devcontainers/base:ubuntu-22.04

RUN set -x \
    && ln -sf /usr/share/zoneinfo/Asia/Tokyo /etc/localtime \
    && echo 'Asia/Tokyo' >/etc/timezone

ARG USERNAME=vscode
RUN apt-get update && apt-get install -y --no-install-recommends \
    sudo \
    curl \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# AWS CLI v2
RUN curl "https://awscli.amazonaws.com/awscli-exe-linux-$(uname -m).zip" -o "awscliv2.zip" \
    && unzip awscliv2.zip \
    && ./aws/install \
    && rm -rf awscliv2.zip aws/

# bun
ARG BUN_VERSION=1.2.20
RUN set -x \
    && curl -fsSL https://bun.sh/install | sudo -u ${USERNAME} bash -s "bun-v${BUN_VERSION}"

# go
ARG GO_VERSION=1.25.0
RUN set -x && curl -fsSL "https://golang.org/dl/go${GO_VERSION}.linux-arm64.tar.gz" | tar -xz -C /usr/local
ENV PATH $PATH:/usr/local/go/bin

# DynamoDB Local用の環境変数
ENV AWS_ACCESS_KEY_ID=dummy
ENV AWS_SECRET_ACCESS_KEY=dummy
ENV AWS_DEFAULT_REGION=ap-northeast-1
ENV DYNAMODB_ENDPOINT=http://dynamodb:8000

USER ${USERNAME}