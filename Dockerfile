FROM ubuntu:16.04
RUN apt-get update -y
RUN apt-get install -y python3-pip python3-dev build-essential git libpq-dev
RUN pip3 install -e git://github.com/andyh2/davislib.git#egg=davislib
RUN pip3 install inflect
RUN pip3 install psycopg2
RUN pip3 install eventlet
RUN pip3 install flask
RUN pip3 install passlib
RUN pip3 install sendgrid
RUN pip3 install xmltodict
RUN pip3 install redis
COPY . /discourse
WORKDIR /discourse
RUN pip3 install -r daviscoursesearch/requirements.txt
CMD ["/usr/bin/python3", "main.py"]
