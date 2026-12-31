import { describe, expect, test } from 'bun:test';
import { convertDockerRunToCompose } from './dockerRunToCompose';

const defaultOpts = {
  includeVersion: false,
  includeContainerName: true,
  autoDeclareNamedVolumes: true,
  defaultRestart: false,
};

describe('convertDockerRunToCompose', () => {
  test('converts multiline docker run with env, ports, volumes, healthcheck, and limits', () => {
    const cmd = `docker run -d \\
      --name app-mysql \\
      -p 3306:3306 \\
      -e MYSQL_ROOT_PASSWORD=secret \\
      -v mysql_data:/var/lib/mysql \\
      -v ./init.sql:/docker-entrypoint-initdb.d/init.sql:ro \\
      --health-cmd="mysqladmin ping -h localhost" \\
      --health-interval=10s \\
      --memory 1g \\
      --cpus 1.5 \\
      --restart unless-stopped \\
      mysql:8.4 --character-set-server=utf8mb4`;

    const res = convertDockerRunToCompose(cmd, defaultOpts);
    expect(res.error).toBeUndefined();
    expect(res.serviceCount).toBe(1);
    expect(res.yaml).toContain('app-mysql:');
    expect(res.yaml).toContain('image: mysql:8.4');
    expect(res.yaml).toContain('"3306:3306"');
    expect(res.yaml).toContain('MYSQL_ROOT_PASSWORD: secret');
    expect(res.yaml).toContain('mysql_data:/var/lib/mysql');
    expect(res.yaml).toContain('volumes:\n  mysql_data:');
    expect(res.yaml).toContain('healthcheck:');
    expect(res.yaml).toContain('cpus: "1.5"');
    expect(res.yaml).toContain('memory: 1g');
    expect(res.yaml).toContain('command: --character-set-server=utf8mb4');
  });

  test('merges multiple docker run commands and extracts shared network', () => {
    const multi = `
docker run -d --name api --network app-net -p 8080:8080 node:22-alpine node server.js

docker run -d --name cache --network app-net -v redis_vol:/data redis:7-alpine
`;
    const res = convertDockerRunToCompose(multi, defaultOpts);
    expect(res.serviceCount).toBe(2);
    expect(res.yaml).toContain('api:');
    expect(res.yaml).toContain('cache:');
    expect(res.yaml).toContain('networks:\n  app-net:\n    driver: bridge');
    expect(res.yaml).toContain('volumes:\n  redis_vol:');
  });

  test('flags privileged mode and docker.sock mount as security warnings', () => {
    const cmd = 'docker run -it --privileged -v /var/run/docker.sock:/var/run/docker.sock alpine sh';
    const res = convertDockerRunToCompose(cmd, defaultOpts);
    expect(res.serviceCount).toBe(1);
    expect(res.yaml).toContain('privileged: true');
    expect(res.yaml).toContain('stdin_open: true');
    expect(res.yaml).toContain('tty: true');
    expect(res.warnings.length).toBeGreaterThanOrEqual(2);
  });
});
