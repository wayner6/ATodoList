use crate::msg;
use serde_json::{json, Value};
use std::sync::OnceLock;
use std::time::Duration;

const AUTH: &str = "https://login.microsoftonline.com/common/oauth2/v2.0";
const GRAPH: &str = "https://graph.microsoft.com/v1.0";
const GRAPH_HOST: &str = "graph.microsoft.com";
const SCOPE: &str = "offline_access Tasks.Read";

static GRAPH_CLIENT: OnceLock<reqwest::Client> = OnceLock::new();

fn client() -> Result<&'static reqwest::Client, String> {
    if let Some(c) = GRAPH_CLIENT.get() {
        return Ok(c);
    }
    let built = reqwest::Client::builder()
        .timeout(Duration::from_secs(40))
        .build()
        .map_err(|e| {
            format!(
                "{}: {e}",
                msg("HTTP 客户端创建失败", "Failed to create HTTP client")
            )
        })?;
    Ok(GRAPH_CLIENT.get_or_init(|| built))
}

fn validate_graph_url(raw: &str) -> Result<reqwest::Url, String> {
    let url = reqwest::Url::parse(raw)
        .map_err(|_| msg("无效的 Graph 接口地址", "Invalid Graph API URL").to_string())?;
    if url.scheme() != "https" {
        return Err(msg(
            "Graph 接口地址必须使用 HTTPS",
            "Graph API URL must use HTTPS",
        )
        .to_string());
    }
    let host = url.host_str().unwrap_or("");
    if !host.eq_ignore_ascii_case(GRAPH_HOST) {
        return Err(msg(
            "拒绝向非微软 Graph 域名发送授权令牌",
            "Refusing to send Graph token to an untrusted host",
        )
        .to_string());
    }
    Ok(url)
}

#[tauri::command]
pub async fn graph_device_start(client_id: String) -> Result<Value, String> {
    let res = client()?
        .post(format!("{AUTH}/devicecode"))
        .form(&[("client_id", client_id.as_str()), ("scope", SCOPE)])
        .send()
        .await
        .map_err(|e| {
            format!(
                "{}: {e}",
                msg(
                    "无法连接微软登录服务",
                    "Failed to connect to Microsoft sign-in service"
                )
            )
        })?;
    let status = res.status();
    let body: Value = res
        .json()
        .await
        .map_err(|e| format!("{}: {e}", msg("响应解析失败", "Failed to parse response")))?;
    if !status.is_success() {
        let desc = body
            .get("error_description")
            .and_then(|v| v.as_str())
            .unwrap_or_else(|| msg("申请设备码失败", "Failed to request device code"));
        return Err(format!(
            "{desc} ({})",
            msg(
                "请确认应用 ID 正确且已允许公共客户端",
                "Verify the Application ID and ensure public client flows are enabled",
            )
        ));
    }
    Ok(json!({
        "deviceCode": body.get("device_code").cloned().unwrap_or(Value::Null),
        "userCode": body.get("user_code").cloned().unwrap_or(Value::Null),
        "verificationUri": body.get("verification_uri").cloned().unwrap_or(Value::Null),
        "expiresIn": body.get("expires_in").cloned().unwrap_or(Value::Null),
        "interval": body.get("interval").cloned().unwrap_or(Value::Null)
    }))
}

#[tauri::command]
pub async fn graph_poll_token(client_id: String, device_code: String) -> Result<Value, String> {
    let res = client()?
        .post(format!("{AUTH}/token"))
        .form(&[
            ("client_id", client_id.as_str()),
            ("grant_type", "urn:ietf:params:oauth:grant-type:device_code"),
            ("device_code", device_code.as_str()),
        ])
        .send()
        .await
        .map_err(|e| {
            format!(
                "{}: {e}",
                msg("轮询授权失败", "Authorization polling failed")
            )
        })?;
    let status = res.status();
    let body: Value = res
        .json()
        .await
        .map_err(|e| format!("{}: {e}", msg("响应解析失败", "Failed to parse response")))?;
    if status.is_success() {
        return Ok(json!({
            "status": "ok",
            "accessToken": body.get("access_token").cloned().unwrap_or(Value::Null),
            "refreshToken": body.get("refresh_token").cloned().unwrap_or(Value::Null),
            "expiresIn": body.get("expires_in").cloned().unwrap_or(Value::Null)
        }));
    }
    let err = body
        .get("error")
        .and_then(|v| v.as_str())
        .unwrap_or("unknown");
    let desc = body
        .get("error_description")
        .and_then(|v| v.as_str())
        .unwrap_or("");
    Ok(match err {
        "authorization_pending" => json!({ "status": "pending" }),
        "slow_down" => json!({ "status": "slow_down" }),
        "expired_token" => json!({
            "status": "expired",
            "message": msg("设备码已过期，请重新开始", "Device code expired. Please try again.")
        }),
        "authorization_declined" => json!({
            "status": "declined",
            "message": msg("登录被拒绝", "Sign-in was declined")
        }),
        _ => json!({ "status": "error", "message": format!("{err}: {desc}") }),
    })
}

#[tauri::command]
pub async fn graph_refresh(client_id: String, refresh_token: String) -> Result<Value, String> {
    let res = client()?
        .post(format!("{AUTH}/token"))
        .form(&[
            ("client_id", client_id.as_str()),
            ("grant_type", "refresh_token"),
            ("refresh_token", refresh_token.as_str()),
            ("scope", SCOPE),
        ])
        .send()
        .await
        .map_err(|e| format!("{}: {e}", msg("刷新令牌失败", "Failed to refresh token")))?;
    let status = res.status();
    let body: Value = res.json().await.map_err(|e| e.to_string())?;
    if !status.is_success() {
        return Err(msg(
            "登录已过期，请重新授权",
            "Session expired. Please sign in again.",
        )
        .into());
    }
    Ok(json!({
        "accessToken": body.get("access_token").cloned().unwrap_or(Value::Null),
        "refreshToken": body.get("refresh_token").cloned().unwrap_or(Value::Null),
        "expiresIn": body.get("expires_in").cloned().unwrap_or(Value::Null)
    }))
}

async fn get_json(token: &str, url: &str) -> Result<Value, String> {
    let safe_url = validate_graph_url(url)?;
    let res = client()?
        .get(safe_url)
        .bearer_auth(token)
        .send()
        .await
        .map_err(|e| {
            format!(
                "{}: {e}",
                msg("请求 Graph 失败", "Graph API request failed")
            )
        })?;
    let status = res.status();
    let body: Value = res.json().await.map_err(|e| e.to_string())?;
    if !status.is_success() {
        let message = body
            .get("error")
            .and_then(|e| e.get("message"))
            .and_then(|m| m.as_str())
            .unwrap_or_else(|| msg("Graph 请求失败", "Graph API request failed"));
        return Err(format!("{message} (HTTP {})", status.as_u16()));
    }
    Ok(body)
}

#[tauri::command]
pub async fn graph_list_lists(token: String, next_link: Option<String>) -> Result<Value, String> {
    let url = next_link.unwrap_or_else(|| format!("{GRAPH}/me/todo/lists?$top=100"));
    let body = get_json(&token, &url).await?;
    Ok(json!({
        "items": body.get("value").cloned().unwrap_or_else(|| json!([])),
        "nextLink": body.get("@odata.nextLink").cloned().unwrap_or(Value::Null)
    }))
}

#[tauri::command]
pub async fn graph_list_tasks(
    token: String,
    list_id: String,
    next_link: Option<String>,
) -> Result<Value, String> {
    let url = match next_link {
        Some(link) => link,
        None => {
            let mut u = reqwest::Url::parse(&format!("{GRAPH}/me/todo/lists/"))
                .map_err(|e| e.to_string())?;
            {
                let mut seg = u
                    .path_segments_mut()
                    .map_err(|_| msg("URL 构造失败", "Failed to build URL").to_string())?;
                seg.push(&list_id);
                seg.push("tasks");
            }
            u.query_pairs_mut()
                .append_pair("$expand", "checklistItems")
                .append_pair("$top", "100");
            u.to_string()
        }
    };
    let body = get_json(&token, &url).await?;
    Ok(json!({
        "items": body.get("value").cloned().unwrap_or_else(|| json!([])),
        "nextLink": body.get("@odata.nextLink").cloned().unwrap_or(Value::Null)
    }))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn validate_graph_url_accepts_https_graph_host() {
        assert!(validate_graph_url("https://graph.microsoft.com/v1.0/me/todo/lists").is_ok());
    }

    #[test]
    fn validate_graph_url_rejects_untrusted_host_or_http() {
        assert!(validate_graph_url("http://graph.microsoft.com/v1.0/me/todo/lists").is_err());
        assert!(validate_graph_url("https://evil.example.com/v1.0/me/todo/lists").is_err());
        assert!(validate_graph_url("https://graph.microsoft.com.evil.com/steal").is_err());
    }
}
