# Discourse Development Environment

We use [Docker](https://www.docker.com/) to maintain a consistent environment between each developer's computers and our production servers.

1. Clone the [git repository](https://github.com/andyh2/discourse)
1. Install the [Docker toolbox](https://www.docker.com/products/docker-toolbox)
1. `touch ~/.bashrc; echo 'eval $(docker-machine env)' >> ~/.bashrc; eval $(docker-machine env)`
1. 'docker-compose up'