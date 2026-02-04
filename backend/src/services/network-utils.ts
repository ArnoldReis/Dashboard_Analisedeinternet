import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Detecta automaticamente o gateway padrão da rede ATIVA.
 * Funciona em Windows, Linux e macOS.
 */
export async function detectGateway(): Promise<string> {
    const platform = process.platform;

    try {
        if (platform === 'win32') {
            // Windows: usa PowerShell para pegar o gateway da interface ativa
            try {
                const { stdout } = await execAsync(
                    'powershell -Command "Get-NetRoute -DestinationPrefix 0.0.0.0/0 | Select-Object -First 1 -ExpandProperty NextHop"'
                );
                const gateway = stdout.trim();
                if (gateway && gateway.match(/^\d+\.\d+\.\d+\.\d+$/)) {
                    console.log(`[Network] Gateway detectado via PowerShell: ${gateway}`);
                    return gateway;
                }
            } catch (e) {
                console.log('[Network] PowerShell falhou, tentando ipconfig...');
            }

            // Fallback: ipconfig (pega o primeiro gateway encontrado)
            const { stdout: ipconfigOut } = await execAsync('ipconfig');
            const gatewayMatch = ipconfigOut.match(/Gateway[^\d]*(\d+\.\d+\.\d+\.\d+)/i);
            if (gatewayMatch) {
                console.log(`[Network] Gateway detectado via ipconfig: ${gatewayMatch[1]}`);
                return gatewayMatch[1];
            }
        } else {
            // Linux/macOS: usa ip route ou netstat
            try {
                const { stdout } = await execAsync('ip route | grep default');
                const match = stdout.match(/default via (\d+\.\d+\.\d+\.\d+)/);
                if (match) return match[1];
            } catch {
                // Fallback para macOS
                const { stdout } = await execAsync('netstat -rn | grep default');
                const match = stdout.match(/default\s+(\d+\.\d+\.\d+\.\d+)/);
                if (match) return match[1];
            }
        }
    } catch (error) {
        console.error('[Network] Erro ao detectar gateway:', error);
    }

    // Fallback padrão comum
    console.log('[Network] Usando gateway fallback: 192.168.1.1');
    return '192.168.1.1';
}

/**
 * Detecta o DNS da operadora (primeiro servidor DNS configurado).
 */
export async function detectDNS(): Promise<string> {
    const platform = process.platform;

    try {
        if (platform === 'win32') {
            // Usar PowerShell para pegar DNS da interface ativa
            try {
                const { stdout } = await execAsync(
                    'powershell -Command "Get-DnsClientServerAddress -AddressFamily IPv4 | Where-Object { $_.ServerAddresses } | Select-Object -First 1 -ExpandProperty ServerAddresses | Select-Object -First 1"'
                );
                const dns = stdout.trim();
                if (dns && dns.match(/^\d+\.\d+\.\d+\.\d+$/)) {
                    console.log(`[Network] DNS detectado via PowerShell: ${dns}`);
                    return dns;
                }
            } catch (e) {
                console.log('[Network] PowerShell DNS falhou, tentando ipconfig...');
            }

            const { stdout } = await execAsync('ipconfig /all');
            const dnsMatch = stdout.match(/DNS Servers[^\d]*(\d+\.\d+\.\d+\.\d+)/i);
            if (dnsMatch) {
                console.log(`[Network] DNS detectado via ipconfig: ${dnsMatch[1]}`);
                return dnsMatch[1];
            }
        } else {
            // Linux: /etc/resolv.conf
            const { stdout } = await execAsync('cat /etc/resolv.conf | grep nameserver');
            const match = stdout.match(/nameserver\s+(\d+\.\d+\.\d+\.\d+)/);
            if (match) return match[1];
        }
    } catch (error) {
        console.error('[Network] Erro ao detectar DNS:', error);
    }

    // Fallback: DNS público
    console.log('[Network] Usando DNS fallback: 8.8.8.8');
    return '8.8.8.8';
}

/**
 * Verifica se houve mudança de gateway (indica troca de rede)
 */
export async function checkNetworkChange(currentGateway: string): Promise<{ changed: boolean; newGateway: string }> {
    const newGateway = await detectGateway();
    return {
        changed: newGateway !== currentGateway,
        newGateway
    };
}
