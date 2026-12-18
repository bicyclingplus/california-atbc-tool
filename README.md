Caltrans BC tool

# local dev

## pre

* docker

## boostrap

* docker compose -f docker-compose-dev.yaml up -d
* load database dump
* setup local dev for server and start
* setup local dev for client and start
* tool will be at http://localhost:5173

# production

## pre

* docker

## bootstrap

* configure .env in client/server
* docker compose up -d
* load database dump
* tool will be at http://localhost:3002
