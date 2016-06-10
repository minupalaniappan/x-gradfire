FROM ubuntu:16.04
RUN apt-get update -y
RUN apt-get install -y python3-pip python3-dev build-essential
COPY ./daviscoursesearch /discourse
WORKDIR /discourse
RUN pip install -r requirements.txt
ENTRYPOINT ['python']
CMD ['main.py']