# HashCheck sample evidence

These files are synthetic and contain no real credentials or private information.

From the HashCheck project directory, create and verify a sample baseline:

~~~bash
hashcheck manifest create examples/evidence examples/baseline.json
hashcheck manifest verify examples/evidence examples/baseline.json --json
~~~

The manifest is stored outside the evidence directory so it cannot be mistaken for evidence content.
